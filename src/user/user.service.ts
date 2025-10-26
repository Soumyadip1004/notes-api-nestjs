import { Injectable } from '@nestjs/common';
import { RegisterDto } from 'src/auth/dto/register.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { pickDtoFields } from 'src/utils/pick-dto-fields';
import { UserDto } from './dto/user.dto';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async getUserByEmail(email: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) return null;

    const userDto = pickDtoFields(UserDto, user);
    return userDto;
  }

  async createUser(registerDto: RegisterDto) {
    const newUser = await this.prisma.user.create({
      data: registerDto,
    });

    const userDto: UserDto = pickDtoFields(UserDto, newUser);
    return userDto;
  }
}
