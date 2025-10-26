import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { UserResponseDto } from 'src/user/dto/user-response.dto';
import { UserService } from 'src/user/user.service';
import { pickDtoFields } from 'src/utils/pick-dto-fields';
import { LoginDto } from './dto/login.dto';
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

  async login(loginDto: LoginDto) {
    /**
     * 1. get the user from the db
     * 2. match the password with the hash password
     * 3. generate JWT token
     * 4. return the token
     */

    const user = await this.userService.getUserByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Email or password is incorrect!');
    }

    const isVerified = await bcrypt.compare(loginDto.password, user.password);
    if (!isVerified) {
      throw new UnauthorizedException('Email or password is incorrect!');
    }

    const token = await this.jwtService.signAsync({
      id: user.id,
      email: user.email,
    });

    const userResponse = pickDtoFields(UserResponseDto, {
      ...user,
      access_token: token,
    });

    return userResponse;
  }
}
