import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.setGlobalPrefix('api');
    app.enableCors({
        origin: [
            'https://quanlyphongkhamfe.vercel.app',
            'http://localhost:3000',
        ],
        credentials: true,
    });
    // app.useGlobalPipes(
    //     new ValidationPipe({
    //         whitelist: true,
    //         forbidNonWhitelisted: true,
    //         transform: true,
    //     }),
    // );
    await app.listen(process.env.PORT!);
    console.clear();
    console.log(` 🚀 Server is running at ${process.env.PORT!}`);
}
void bootstrap();
