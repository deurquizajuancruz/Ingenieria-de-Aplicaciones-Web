import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/jwt.strategy.js';
import { CreateSiteDto } from '../dtos/site/create-site.dto.js';
import { TransformObjectId } from '../helpers/transform-object-id.js';
import { CrawlerService } from '../services/crawler.service.js';
import { SiteService } from '../services/site.service.js';
import { UserService } from '../services/user.service.js';
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import mongoose from 'mongoose';

@ApiBearerAuth()
@Controller('sites')
export class SiteController {
  constructor(
    private readonly siteService: SiteService,
    private readonly userService: UserService,
    private readonly crawlerService: CrawlerService) { }

  @Get('')
  @ApiOperation({
    summary: 'Listar los sitios del usuario autenticado',
    description:
      'Devuelve todos los sitios registrados por el usuario del token.',
  })
  @ApiOkResponse({ description: 'Listado de sitios del usuario.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente o inválido.' })
  async getUserSites(
    @CurrentUser() user: AuthUser
  ) {
    const { _id: userId } = await this.userService.findOrCreateBySub(user.id);
    return await this.siteService.getUserSites(userId);
  }

  @Post()
  @ApiOperation({
    summary: 'Crear un sitio',
    description:
      'Registra un sitio del usuario del token con su profundidad, frecuencia y extractor.',
  })
  @ApiCreatedResponse({ description: 'Sitio creado correctamente.' })
  @ApiBadRequestResponse({
    description: 'El body es inválido.',
  })
  @ApiUnauthorizedResponse({ description: 'Token ausente o inválido.' })
  async createSite(@CurrentUser() user: AuthUser, @Body() body: CreateSiteDto) {
    const { _id: userId } = await this.userService.findOrCreateBySub(user.id);
    const site = await this.siteService.createSite(userId, body);
    await this.crawlerService.startJob(site);

    return site;
  }

  @Patch(':siteId/change-status')
  @ApiOperation({
    summary: 'Cambiar estado de sitio',
    description:
      'Cambia el estado de un sitio. Si está activo, pasa a estar inactivo. Si está inactivo, pasa a estar activo.',
  })
  @ApiParam({
    name: 'siteId',
    type: String,
    description: 'SiteId del sitio.',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiNotFoundResponse({
    description: 'El sitio no existe o no pertenece al usuario.',
  })
  @ApiOkResponse({
    description: 'El estado del sitio fue cambiado correctamente.',
  })
  @ApiBadRequestResponse({
    description: 'El siteId es inválido.',
  })
  @ApiUnauthorizedResponse({ description: 'Token ausente o inválido.' })
  async changeSiteStatus(
    @Param('siteId', TransformObjectId) siteId: mongoose.Types.ObjectId,
    @CurrentUser() user: AuthUser
  ) {
    const { _id: userId } = await this.userService.findOrCreateBySub(user.id);
    return await this.siteService.changeSiteStatus(siteId, userId);
  }

  // @Post(':siteId/crawl')
  // @ApiOperation({
  //   summary: 'Iniciar el crawling de sitio',
  //   description: 'Inicia el crawling para que los jobs se empiecen a ejecutar automáticamente'
  // })
  // @ApiParam({
  //   name: 'siteId',
  //   type: String,
  //   description: 'SiteId del sitio a crawlear',
  // })
  // @ApiNotFoundResponse({
  //   description: 'El sitio no existe o no pertenece al usuario.',
  // })
  // @ApiOkResponse({
  //   description: 'El crawling del sitio fue empezado correctamente.',
  // })
  // @ApiBadRequestResponse({
  //   description: 'El siteId es inválido.',
  // })
  // @ApiUnauthorizedResponse({ description: 'Token ausente o inválido.' })
  // async crawlSite(
  //   @Param('siteId', TransformObjectId) siteId: mongoose.Types.ObjectId,
  //   @CurrentUser() user: AuthUser
  // ) {
  //   const { _id: userId } = await this.userService.findOrCreateBySub(user.id);
  //   return 0;
  // }

}
