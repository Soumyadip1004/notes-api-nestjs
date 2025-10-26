import { ConflictException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { UserResponseDto } from 'src/user/dto/user-response.dto';
import { UserService } from 'src/user/user.service';
import { pickDtoFields } from 'src/utils/pick-dto-fields';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    /**
     * 1. check email already exits?
     * 2. hash the password
     * 3. create user
     * 4. generate JWT token
     * 5. return the token
     */

    const user = await this.userService.getUserByEmail(registerDto.email);

    if (user) {
      throw new ConflictException('Email already taken');
    }

    const hashedPass = await bcrypt.hash(registerDto.password, 10);

    const newUser = await this.userService.createUser({
      ...registerDto,
      password: hashedPass,
    });

    const token = await this.jwtService.signAsync({
      id: newUser.id,
      email: newUser.email,
    });

    const userResponse = pickDtoFields(UserResponseDto, {
      ...newUser,
      access_token: token,
    });

    return userResponse;
  }
}
