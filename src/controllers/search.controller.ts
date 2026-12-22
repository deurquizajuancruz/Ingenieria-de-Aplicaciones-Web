import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
    ApiBadRequestResponse,
    ApiOkResponse,
    ApiOperation,
    ApiQuery,
    ApiSecurity,
    ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { SearchQDto } from '../dtos/pageDocument/search-q.dto.js';
import { Public } from '../auth/public.decorator.js';
import { UserService } from '../services/user.service.js';
import { ApiKeyGuard } from '../auth/api-key.guard.js';
import { PageDocumentService } from '../services/pageDocument.service.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/jwt.strategy.js';

@ApiSecurity('api-key')
@Public()
@Controller('search')
export class SearchController {
    constructor(
        private readonly userService: UserService,
        private readonly pageDocumentService: PageDocumentService) { }

    @Get()
    @UseGuards(ApiKeyGuard)
    @ApiOperation({
        summary: 'Buscar texto en documentos con API Key',
        description:
            'Busca un texto en los documentos extraídos de los sitios del usuario dueño de la API Key. ' +
            'Pensado para integrar la búsqueda en otras aplicaciones.',
    })
    @ApiQuery({
        name: 'q',
        type: String,
        description: 'Texto a buscar entre los documentos.',
        example: 'Argentina',
    })
    @ApiOkResponse({
        description: 'Listado de documentos con el texto. Array vacío si ningún documento lo contiene.',
    })
    @ApiBadRequestResponse({ description: 'Texto vacío o inválido.' })
    @ApiUnauthorizedResponse({ description: 'API Key ausente o inválida.' })
    async search(@Query() data: SearchQDto, @CurrentUser() user: AuthUser) {
        const { _id: userId } = await this.userService.findOrCreateBySub(user.id);
        return await this.pageDocumentService.getPageDocumentsText(userId, data.q);
    }
}