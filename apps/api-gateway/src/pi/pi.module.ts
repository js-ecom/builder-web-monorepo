import { Module } from "@nestjs/common";
import { PiController } from "./pi.controller";
import { PiNetworkService } from "./pi-network.service";

@Module({
  controllers: [PiController],
  providers: [PiNetworkService],
  exports: [PiNetworkService],
})
export class PiModule {}

