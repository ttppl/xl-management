import {BaseFormItemPropsType, Nullable} from "../../types/commonTypes";
import {Switch} from "antd";
import {SwitchProps} from "antd/lib/switch";

function ColumnBooleanSelector ({value,onChange,...rest}:BaseFormItemPropsType<Nullable<'Y' | 'N'>>&SwitchProps){
    return <Switch {...rest} checked={value==='Y'} onChange={(e)=>onChange?.(e?'Y':'N')}/>
}

export default ColumnBooleanSelector