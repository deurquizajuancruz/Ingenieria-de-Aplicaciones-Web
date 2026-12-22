import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { UserService } from "../services/user.service.js";


@Injectable()
export class ApiKeyGuard implements CanActivate {
    constructor(private readonly userService: UserService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const key = request.headers.authorization;
        if (!key) {
            throw new UnauthorizedException("API Key ausente o inválida");
        }
        const user = await this.userService.findByApiKey(key);
        if (!user) {
            throw new UnauthorizedException("API Key ausente o inválida");
        }
        request.user = { id: user.sub };
        return true;
    }
}