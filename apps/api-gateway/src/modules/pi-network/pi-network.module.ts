// apps/api-gateway/src/modules/pi-network/pi-network.module.ts
import { Module } from "@nestjs/common";
import { PiNetworkController } from "./pi-network.controller";
import { PiNetworkService } from "./pi-network.service";

@Module({
  controllers: [PiNetworkController],
  providers: [PiNetworkService],
  exports: [PiNetworkService],
})
export class PiNetworkModule {}

