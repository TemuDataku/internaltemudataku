import "reflect-metadata";
import { Prisma } from "@prisma/client";
import { ArgumentsHost, Catch, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { Operation, Guard, db } from "./auth";
import { Learning } from "./learning";

@Catch(Prisma.PrismaClientKnownRequestError)
class DatabaseError {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const status =
      error.code === "P2025" ? 404 : error.code === "P2002" ? 409 : 500;
    host
      .switchToHttp()
      .getResponse()
      .status(status)
      .json({
        message:
          status === 409
            ? "Data sudah ada atau sudah dinilai."
            : status === 404
              ? "Data tidak ditemukan."
              : "Penyimpanan bermasalah.",
      });
  }
}

@Module({
  controllers: [Learning],
  providers: [
    Guard,
    Operation,
    { provide: "APP_FILTER", useClass: DatabaseError },
  ],
})
export class AppModule {}
async function start() {
  if (!process.env.REDIS_URL || !process.env.DATABASE_URL)
    throw Error("Konfigurasi Knowledge belum lengkap");
  await db.$connect();
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  await app.listen(
    Number(
      process.env.PORT ?? (process.env.NODE_ENV === "production" ? 3220 : 3210),
    ),
    "127.0.0.1",
  );
}
if (require.main === module) void start();
