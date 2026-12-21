import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/jwt.strategy.js';
import { TransformObjectId } from '../helpers/transform-object-id.js';
import { PageDocumentService } from '../services/pageDocument.service.js';
import { UserService } from '../services/user.service.js';
import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import mongoose from 'mongoose';
import { SearchTextDto } from '../dtos/pageDocument/search-text.dto.js';

@ApiBearerAuth()
@Controller('pageDocuments')
export class PageDocumentController {
  constructor(private readonly pageDocumentService: PageDocumentService, private readonly userService: UserService) { }

  @Get()
  @ApiOperation({
    summary: 'Listar los documents de un job',
    description:
      'Devuelve los documentos extraídos durante la corrida indicada.',
  })
  @ApiQuery({
    name: 'jobId',
    type: String,
    description: 'ObjectId del job cuyos documentos se quieren listar.',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiOkResponse({ description: 'Listado de documentos del job.' })
  @ApiBadRequestResponse({ description: 'El jobId no es un ObjectId válido.' })
  @ApiNotFoundResponse({
    description: 'El job no existe o no pertenece al usuario.',
  })
  @ApiUnauthorizedResponse({ description: 'Token ausente o inválido.' })
  async getPageDocumentsJob(
    @Query('jobId', TransformObjectId) jobId: mongoose.Types.ObjectId,
    @CurrentUser() user: AuthUser
  ) {
    const { _id: userId } = await this.userService.findOrCreateBySub(user.id);
    return await this.pageDocumentService.getPageDocumentsJob(jobId, userId);
  }

  @Get('/search')
  @ApiOperation({
    summary: 'Buscar texto en documentos',
    description: 'Busca un determinado texto dentro de los documentos y devuelve todos los pageDocuments que lo contengan'
  })
  @ApiQuery({
    name: 'text',
    type: String,
    description: "Texto a buscar entre los documentos",
    example: "Argentina"
  })
  @ApiOkResponse({ description: 'Listado de documentos con el texto. Devuelve vacío si no hay documentos que contengan ese texto' })
  @ApiBadRequestResponse({ description: 'Texto vacío o inválido' })
  @ApiUnauthorizedResponse({ description: 'Token ausente o inválido.' })
  async searchPageDocuments(
    @Query() data: SearchTextDto,
    @CurrentUser() user: AuthUser) {
    const { _id: userId } = await this.userService.findOrCreateBySub(user.id);
    return await this.pageDocumentService.getPageDocumentsText(userId, data.text);
  }
}
