import {pgTable,uuid,varchar,timestamp} from "drizzle-orm/pg-core";
import {usersTable} from "./auth.schema.js";
import {pollTable} from "./poll.schema.js";
import { questionTable } from "./question.schema.js";
import { visitorTable } from "./visitor.schema.js";
import { optionTable } from "./option.schema.js";
 
export const answerTable=pgTable("answerTable",{
   id:uuid("id").primaryKey().defaultRandom(),
   verifiedUser:uuid("verified_user").references(()=>usersTable.id,{onDelete:"cascade"}),
   anonymousUser:varchar("anonymous_user").references(()=>visitorTable.visitorId,{onDelete:"cascade"}),
   pollId:uuid("poll_id").notNull().references(()=>pollTable.id,{onDelete:"cascade"}),
   questionId:uuid("question_id").notNull().references(()=>questionTable.id,{onDelete:"cascade"}),
   answer:uuid("answer").notNull().references(()=>optionTable.id,{onDelete:"cascade"}),
   createdAt: timestamp("created_at").defaultNow(),
})