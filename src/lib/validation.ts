import {z} from "zod";const text=(min:number,max:number)=>z.string().trim().min(min).max(max);
export const reportSchema=z.object({center_id:z.string().uuid().nullable(),report_type:z.enum(["new_aid","missing_product","no_longer_needed","closed","hours_changed","incorrect","other"]),description:text(10,2000),reporter_name:z.string().trim().max(100).optional(),reporter_phone:z.string().trim().max(30).optional(),website:z.literal("").optional()});
export const submissionSchema=z.object({existing_center_id:z.string().uuid().optional(),name:text(3,160),type:text(2,80),address:text(5,250),neighborhood:text(2,100),location_reference:z.string().trim().max(300).optional(),contact_name:z.string().trim().max(120).optional(),contact_phone:z.string().trim().max(30).optional(),needs_known:text(5,2000),description:text(10,3000),source:text(3,500),website:z.literal("").optional()});
export const centerIdSchema=z.string().uuid();
export const centerStatusSchema=z.enum(["critical","urgent","needs_support","stable","inactive"]);
export const needStatusSchema=z.enum(["critical","high","medium","covered","not_needed"]);
export const centerCreateSchema=z.object({name:text(3,160),slug:z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(160),type:text(2,80),address:text(5,250),neighborhood:text(2,100),status:centerStatusSchema,description:z.string().trim().max(3000).optional()});
