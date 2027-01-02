import Base_dto from "../../../common/dto/baseDto.js";
import { z } from "zod";

class google_dto extends Base_dto {
  static schema = z.object({
    code: z.string().min(1, "Google authorization code is required"),
  });
}

export default google_dto;