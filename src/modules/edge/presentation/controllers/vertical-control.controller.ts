import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'node:crypto';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { EdgeRoute, RequireEdgePermissions } from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import {
  DiscoverVerticalControlCapabilitiesUseCase,
  DiscoverVerticalControlContractUseCase,
  HandshakeVerticalControlEndpointUseCase,
  HealthCheckVerticalControlEndpointUseCase,
  ListVerticalControlResourcesUseCase,
  PatchVerticalControlEndpointUseCase,
  QuarantineVerticalControlEndpointUseCase,
  ReceiveVerticalControlCallbackUseCase,
  ReconcileVerticalControlExchangeUseCase,
  RegisterVerticalControlEndpointUseCase,
  ValidateVerticalControlEndpointUseCase,
} from '../../application/vertical-control/vertical-control.use-cases.js';
import {
  VerticalControlEndpointStatus,
  type ControlExchangeStatus,
} from '../../domain/vertical-control/vertical-control.types.js';
import {
  VerticalControlActionDto,
  VerticalControlPaginationQueryDto,
  PatchVerticalControlEndpointDto,
  QuarantineVerticalControlEndpointDto,
  ReceiveVerticalControlCallbackDto,
  ReconcileVerticalControlExchangeDto,
  RegisterVerticalControlEndpointDto,
} from '../dto/vertical-control.dto.js';

type EdgeRequest = { user?: { sub?: string; id?: string } };

function actorId(req: EdgeRequest): string {
  return req.user?.sub ?? req.user?.id ?? 'unknown';
}

function correlationOf(body?: { correlationId?: string }): string {
  return body?.correlationId?.trim() || randomUUID();
}

@ApiTags('edge-p7-vertical-control')
@ApiBearerAuth()
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/vertical-controls')
export class EdgeVerticalControlController {
  constructor(
    private readonly lists: ListVerticalControlResourcesUseCase,
    private readonly registerEndpoint: RegisterVerticalControlEndpointUseCase,
    private readonly patchEndpointCase: PatchVerticalControlEndpointUseCase,
    private readonly validateEndpoint: ValidateVerticalControlEndpointUseCase,
    private readonly handshake: HandshakeVerticalControlEndpointUseCase,
    private readonly discoverContract: DiscoverVerticalControlContractUseCase,
    private readonly discoverCapabilities: DiscoverVerticalControlCapabilitiesUseCase,
    private readonly healthCheck: HealthCheckVerticalControlEndpointUseCase,
    private readonly quarantine: QuarantineVerticalControlEndpointUseCase,
    private readonly reconcile: ReconcileVerticalControlExchangeUseCase,
    private readonly receiveCallback: ReceiveVerticalControlCallbackUseCase,
  ) {}

  @Get('endpoints')
  @RequireEdgePermissions('platform:vertical_control:read')
  @ApiOperation({ summary: 'List Vertical Control endpoints' })
  listEndpoints(@Query() query: VerticalControlPaginationQueryDto) {
    return this.lists.listEndpoints({
      limit: query.limit ?? 20,
      offset: query.offset ?? 0,
      verticalId: query.verticalId,
      platformId: query.platformId,
      status: query.status as VerticalControlEndpointStatus | undefined,
      q: query.q,
    });
  }

  @Get('endpoints/:id')
  @RequireEdgePermissions('platform:vertical_control:read')
  async getEndpoint(@Param('id') id: string) {
    const item = await this.lists.getEndpoint(id);
    if (!item) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Endpoint not found');
    return item;
  }

  @Post('endpoints')
  @RequireEdgePermissions('platform:vertical_control:manage')
  @ApiOperation({ summary: 'Register a Vertical Control endpoint (credential_ref opaque only)' })
  @ApiBody({ type: RegisterVerticalControlEndpointDto })
  createEndpoint(@Req() req: EdgeRequest, @Body() body: RegisterVerticalControlEndpointDto) {
    return this.registerEndpoint.execute({
      actorId: actorId(req),
      correlationId: correlationOf(body),
      verticalRegistryId: body.verticalRegistryId,
      verticalId: body.verticalId,
      platformId: body.platformId,
      environmentId: body.environmentId,
      code: body.code,
      baseUrl: body.baseUrl,
      contractVersion: body.contractVersion,
      authProfile: body.authProfile,
      credentialRef: body.credentialRef,
      allowedScopes: body.allowedScopes,
    });
  }

  @Patch('endpoints/:id')
  @RequireEdgePermissions('platform:vertical_control:manage')
  @ApiOperation({
    summary:
      'Patch a Vertical Control endpoint configuration (optimistic lock on version)',
  })
  @ApiBody({ type: PatchVerticalControlEndpointDto })
  patchEndpoint(
    @Req() req: EdgeRequest,
    @Param('id') id: string,
    @Body() body: PatchVerticalControlEndpointDto,
  ) {
    return this.patchEndpointCase.execute({
      actorId: actorId(req),
      correlationId: correlationOf(body),
      endpointId: id,
      expectedVersion: body.expectedVersion,
      baseUrl: body.baseUrl,
      contractVersion: body.contractVersion,
      authProfile: body.authProfile,
      credentialRef: body.credentialRef,
      allowedScopes: body.allowedScopes,
      metadata: body.metadata,
    });
  }

  @Post('endpoints/:id/validate')
  @RequireEdgePermissions('platform:vertical_control:validate')
  @ApiBody({ type: VerticalControlActionDto })
  validate(
    @Req() req: EdgeRequest,
    @Param('id') id: string,
    @Body() body: VerticalControlActionDto,
  ) {
    return this.validateEndpoint.execute({
      actorId: actorId(req),
      correlationId: correlationOf(body),
      endpointId: id,
    });
  }

  @Post('endpoints/:id/handshake')
  @RequireEdgePermissions('platform:vertical_control:handshake')
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  @ApiBody({ type: VerticalControlActionDto })
  runHandshake(
    @Req() req: EdgeRequest,
    @Param('id') id: string,
    @Body() body: VerticalControlActionDto,
    @Headers('idempotency-key') idemHeader?: string,
  ) {
    return this.handshake.execute({
      actorId: actorId(req),
      correlationId: correlationOf(body),
      endpointId: id,
      idempotencyKey: idemHeader?.trim() || body.idempotencyKey,
    });
  }

  @Post('endpoints/:id/discover-contract')
  @RequireEdgePermissions('platform:vertical_control:discover')
  @ApiBody({ type: VerticalControlActionDto })
  runDiscoverContract(
    @Req() req: EdgeRequest,
    @Param('id') id: string,
    @Body() body: VerticalControlActionDto,
    @Headers('idempotency-key') idemHeader?: string,
  ) {
    return this.discoverContract.execute({
      actorId: actorId(req),
      correlationId: correlationOf(body),
      endpointId: id,
      idempotencyKey: idemHeader?.trim() || body.idempotencyKey,
    });
  }

  @Post('endpoints/:id/discover-capabilities')
  @RequireEdgePermissions('platform:vertical_control:discover')
  @ApiBody({ type: VerticalControlActionDto })
  runDiscoverCapabilities(
    @Req() req: EdgeRequest,
    @Param('id') id: string,
    @Body() body: VerticalControlActionDto,
    @Headers('idempotency-key') idemHeader?: string,
  ) {
    return this.discoverCapabilities.execute({
      actorId: actorId(req),
      correlationId: correlationOf(body),
      endpointId: id,
      idempotencyKey: idemHeader?.trim() || body.idempotencyKey,
    });
  }

  @Post('endpoints/:id/health-check')
  @RequireEdgePermissions('platform:vertical_control:health')
  @ApiBody({ type: VerticalControlActionDto })
  runHealthCheck(
    @Req() req: EdgeRequest,
    @Param('id') id: string,
    @Body() body: VerticalControlActionDto,
    @Headers('idempotency-key') idemHeader?: string,
  ) {
    return this.healthCheck.execute({
      actorId: actorId(req),
      correlationId: correlationOf(body),
      endpointId: id,
      idempotencyKey: idemHeader?.trim() || body.idempotencyKey,
    });
  }

  @Post('endpoints/:id/quarantine')
  @RequireEdgePermissions('platform:vertical_control:quarantine')
  @ApiBody({ type: QuarantineVerticalControlEndpointDto })
  quarantineEndpoint(
    @Req() req: EdgeRequest,
    @Param('id') id: string,
    @Body() body: QuarantineVerticalControlEndpointDto,
  ) {
    return this.quarantine.execute({
      actorId: actorId(req),
      correlationId: correlationOf(body),
      endpointId: id,
      reason: body.reason,
    });
  }

  @Get('endpoints/:id/contracts')
  @RequireEdgePermissions('platform:vertical_control:read')
  @ApiOperation({ summary: 'List negotiated contracts for an endpoint' })
  listEndpointContracts(@Param('id') id: string) {
    return this.lists.listContracts(id);
  }

  @Get('endpoints/:id/health-checks')
  @RequireEdgePermissions('platform:vertical_control:read')
  @ApiOperation({ summary: 'List health check history for an endpoint' })
  listEndpointHealthChecks(
    @Param('id') id: string,
    @Query() query: VerticalControlPaginationQueryDto,
  ) {
    return this.lists.listHealthChecks({
      endpointId: id,
      limit: query.limit ?? 20,
      offset: query.offset ?? 0,
    });
  }

  @Get('endpoints/:id/history')
  @RequireEdgePermissions('platform:vertical_control:history:read')
  @ApiOperation({ summary: 'List status/action history for an endpoint' })
  listEndpointHistory(
    @Param('id') id: string,
    @Query() query: VerticalControlPaginationQueryDto,
  ) {
    return this.lists.listEndpointHistory(id, {
      limit: query.limit ?? 20,
      offset: query.offset ?? 0,
    });
  }

  @Get('endpoints/:id/exchanges')
  @RequireEdgePermissions('platform:vertical_control:read')
  listEndpointExchanges(
    @Param('id') id: string,
    @Query() query: VerticalControlPaginationQueryDto,
  ) {
    return this.lists.listExchanges({
      endpointId: id,
      limit: query.limit ?? 20,
      offset: query.offset ?? 0,
      status: query.status as ControlExchangeStatus | undefined,
      q: query.q,
    });
  }

  @Get('endpoints/:id/capabilities')
  @RequireEdgePermissions('platform:vertical_control:read')
  listCapabilities(@Param('id') id: string) {
    return this.lists.listCapabilities(id);
  }

  @Get('exchanges')
  @RequireEdgePermissions('platform:vertical_control:read')
  @ApiOperation({ summary: 'List Vertical Control exchanges across endpoints' })
  listExchanges(@Query() query: VerticalControlPaginationQueryDto) {
    return this.lists.listExchanges({
      endpointId: query.endpointId,
      limit: query.limit ?? 20,
      offset: query.offset ?? 0,
      status: query.status as ControlExchangeStatus | undefined,
      q: query.q,
    });
  }

  @Get('credentials')
  @RequireEdgePermissions('platform:vertical_control:read')
  @ApiOperation({
    summary: 'List credential bindings (opaque refs only — never secrets)',
  })
  listCredentials(@Query() query: VerticalControlPaginationQueryDto) {
    return this.lists.listCredentials({
      endpointId: query.endpointId,
      limit: query.limit ?? 20,
      offset: query.offset ?? 0,
      status: query.status,
      q: query.q,
    });
  }

  @Get('exchanges/:id')
  @RequireEdgePermissions('platform:vertical_control:read')
  async getExchange(@Param('id') id: string) {
    const item = await this.lists.getExchange(id);
    if (!item) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Exchange not found');
    return item;
  }

  @Post('exchanges/:id/reconcile')
  @RequireEdgePermissions('platform:vertical_control:reconcile')
  @ApiBody({ type: ReconcileVerticalControlExchangeDto })
  reconcileExchange(
    @Req() req: EdgeRequest,
    @Param('id') id: string,
    @Body() body: ReconcileVerticalControlExchangeDto,
  ) {
    return this.reconcile.execute({
      actorId: actorId(req),
      correlationId: correlationOf(body),
      exchangeId: id,
      outcome: body.outcome,
      notes: body.notes,
    });
  }

  @Post('callbacks/:endpointId')
  @RequireEdgePermissions('platform:vertical_control:manage')
  @ApiOperation({
    summary: 'Ingest Vertical Control callback (signature verified, inbox dedup)',
  })
  @ApiBody({ type: ReceiveVerticalControlCallbackDto })
  ingestCallback(
    @Req() req: EdgeRequest,
    @Param('endpointId') endpointId: string,
    @Body() body: ReceiveVerticalControlCallbackDto,
  ) {
    return this.receiveCallback.execute({
      actorId: actorId(req),
      correlationId: correlationOf(body),
      endpointId,
      callbackId: body.callbackId,
      idempotencyKey: body.idempotencyKey,
      payload: body.payload,
      signature: body.signature,
      signatureAlg: body.signatureAlg,
      issuedAt: body.issuedAt,
      requestId: body.requestId,
      exchangeId: body.exchangeId,
    });
  }
}
