import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/jwt.strategy.js';
import { UserService } from '../services/user.service.js';
import { Controller, Get, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) { }

  @Get('me')
  @ApiOperation({
    summary: 'Obtener el usuario autenticado',
    description:
      'Devuelve el usuario del token. Si es su primer acceso, lo registra.',
  })
  @ApiOkResponse({ description: 'El usuario autenticado.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente o inválido.' })
  async getMe(@CurrentUser() user: AuthUser) {
    return await this.userService.findOrCreateBySub(user.id);
  }

  @Post('me/api-key')
  @ApiOperation({
    summary: 'Obtener una API Key para el usuario',
    description: 'Genera una nueva API Key para el usuario'
  })
  @ApiCreatedResponse({
    description: 'API Key generada. Si ya existía una, la anterior deja de funcionar.',
    schema: {
      example: { apiKey: '3f2b8c1e-9d4a-4e6b-8a57-1c0d9e7f2b34' },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Token ausente o inválido.' })
  async generateApiKey(@CurrentUser() user: AuthUser) {
    return this.userService.generateApiKey(user.id);
  }
}
