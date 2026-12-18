import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/jwt.strategy.js';
import { GetUserJobsDto } from '../dtos/job/get-user-jobs.dto.js';
import { TransformObjectId } from '../helpers/transform-object-id.js';
import { JobService } from '../services/job.service.js';
import { UserService } from '../services/user.service.js';
import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import mongoose from 'mongoose';

@ApiBearerAuth()
@Controller('jobs')
export class JobController {
  constructor(
    private readonly jobService: JobService,
    private readonly userService: UserService,
  ) {}

  @Get('')
  @ApiOperation({
    summary: 'Listar los jobs del usuario autenticado y opcionalmente de un sitio',
    description:
      'Devuelve los jobs disparados sobre los sitios del usuario del token. ' +
      'Si se envía siteId, se acotan a ese sitio; el sitio debe pertenecer al usuario.',
  })
  @ApiQuery({
    name: 'siteId',
    type: String,
    required: false,
    description:
      'ObjectId de un sitio del usuario. Si se omite, se devuelven los jobs de todos sus sitios.',
    example: '507f1f77bcf86cd799439012',
  })
  @ApiOkResponse({
    description:
      'Listado de jobs. Array vacío si el usuario no tiene sitios o no hay jobs.',
  })
  @ApiBadRequestResponse({
    description: 'El siteId no es un ObjectId válido.',
  })
  @ApiNotFoundResponse({
    description: 'El sitio no pertenece al usuario.',
  })
  @ApiUnauthorizedResponse({ description: 'Token ausente o inválido.' })
  async getUserJobs(
    @CurrentUser() user: AuthUser,
    @Query() data: GetUserJobsDto,
  ) {
    const { _id: userId } = await this.userService.findOrCreateBySub(user.id);
    const transformer = new TransformObjectId();
    const siteId = data.siteId ? transformer.transform(data.siteId) : undefined;
    return await this.jobService.getUserJobs(userId, siteId);
  }

  @Get(':jobId')
  @ApiOperation({ summary: 'Obtener un job por id' })
  @ApiParam({
    name: 'jobId',
    type: String,
    description: 'ObjectId del job.',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiOkResponse({ description: 'El job solicitado.' })
  @ApiBadRequestResponse({ description: 'El id no es un ObjectId válido.' })
  @ApiNotFoundResponse({
    description: 'El job no existe o no pertenece al usuario.',
  })
  @ApiUnauthorizedResponse({ description: 'Token ausente o inválido.' })
  async getJob(
    @Param('jobId', TransformObjectId) jobId: mongoose.Types.ObjectId,
    @CurrentUser() user: AuthUser
  ) {
    const { _id: userId } = await this.userService.findOrCreateBySub(user.id);
    return await this.jobService.getJob(jobId, userId);
  }
}
