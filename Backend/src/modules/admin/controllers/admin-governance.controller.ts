import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Query } from '@nestjs/common';
import { AdminOnly } from '../../../common/decorators/admin-only.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../../common/types/auth-user';
import { AdminService } from '../services/admin.service';
import { AdminListQueryDto } from '../dto/admin-list.query.dto';
import { SetRoleDto } from '../dto/set-role.dto';

@Controller('admin')
@AdminOnly()
export class AdminGovernanceController {
  constructor(private readonly admin: AdminService) {}

  @Get('users')
  listUsers(@Query() query: AdminListQueryDto) {
    return this.admin.listUsers(query);
  }

  @Patch('users/:id/role')
  setRole(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetRoleDto,
  ) {
    return this.admin.setUserRole(user, id, dto);
  }

  @Get('roles')
  roles() {
    return this.admin.listRoles();
  }

  @Get('audit')
  audit(@Query() query: AdminListQueryDto) {
    return this.admin.listAudit(query);
  }
}
