import { Module } from "@nestjs/common";
import { ChaosGateway } from "./chaos/chaos.gateway";
import { ChaosService } from "./chaos/chaos.service";
import { PrismaService } from "./prisma.service";

@Module({
  providers: [PrismaService, ChaosService, ChaosGateway],
})
export class AppModule {}
