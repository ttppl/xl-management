import {get} from "./config";
import {debounce} from "lodash";
import {BaseResultType} from "../types/requestTypes";

export async function getTerminalId() {
    return await get<BaseResultType<string>>(`/terminal/pid`)
}

export const resizeTerminal = debounce(async (id:string|number,size:{cols:string|number,rows:string|number})=>{
    return await get<BaseResultType<any>>(`/terminal/size/${id}`,size)
},500)