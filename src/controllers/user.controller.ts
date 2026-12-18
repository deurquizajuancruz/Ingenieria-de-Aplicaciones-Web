import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/jwt.strategy.js';
import { UserService } from '../services/user.service.js';
import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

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
}
