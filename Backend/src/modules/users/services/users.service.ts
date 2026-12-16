import { Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '@prisma/client';
import { UsersRepository } from '../repositories/users.repository';
import type { UpdateUserDto } from '../dto/update-user.dto';

export interface PublicUser {
  id: string;
  role: User['role'];
  phone: string | null;
  email: string | null;
  displayName: string | null;
  hospitalId: string | null;
  mustChangePassword: boolean;
}

@Injectable()
export class UsersService {
  constructor(private readonly users: UsersRepository) {}

  async getById(id: string): Promise<PublicUser> {
    const user = await this.users.findById(id);
    if (!user) {
      throw new NotFoundException('not_found');
    }
    return this.toPublic(user);
  }

  async update(id: string, dto: UpdateUserDto): Promise<PublicUser> {
    // Role and tenant are server-controlled and never changed by the client.
    const user = await this.users.update(id, {
      displayName: dto.displayName,
      email: dto.email,
    });
    return this.toPublic(user);
  }

  private toPublic(user: User): PublicUser {
    return {
      id: user.id,
      role: user.role,
      phone: user.phone,
      email: user.email,
      displayName: user.displayName,
      hospitalId: user.hospitalId,
      mustChangePassword: user.mustChangePassword,
    };
  }
}
