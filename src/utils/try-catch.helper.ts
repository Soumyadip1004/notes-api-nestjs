import {
  HttpException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';

export async function tryCatch<T>(
  fn: () => Promise<T>,
  logger = new Logger('TryCatchHelper'),
  contextMessage = 'Operation failed',
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof HttpException) {
      throw error;
    } else if (error instanceof Error) {
      logger.error(`${contextMessage}: ${error.message}`);
    } else {
      logger.error(`${contextMessage}: Unknown error`, JSON.stringify(error));
    }

    throw new InternalServerErrorException(contextMessage);
  }
}
