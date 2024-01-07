import {get} from "./config";
import {debounce} from "lodash";

export async function getTerminalId() {
    return await get<any,string>(`/terminal/pid`)
}

export const resizeTerminal = debounce(async (id:string|number,size:{cols:string|number,rows:string|number})=>{
    return await get<any,null>(`/terminal/size/${id}`,size)
},500)