import { Config } from "@remotion/cli/config";
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(28);
Config.setX264Preset("slow");
Config.setPixelFormat("yuv420p");
Config.setMuted(true);
Config.setOverwriteOutput(true);
