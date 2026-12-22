import {describe,it,expect} from "vitest";
import {quizSchema,referenceSchema} from "../../packages/contracts/src/index";
import data from "../../content/references.json";
describe("hợp đồng",()=>{it("từ chối đáp án ngoài lựa chọn",()=>{expect(quizSchema.safeParse({question:"Q",options:["A","B"],answer:2,explanation:"E"}).success).toBe(false);});it("default đã xác minh cần giá trị",()=>{const {defaultValue,...ref}=data[0];void defaultValue;expect(referenceSchema.safeParse(ref).success).toBe(false);});});
