import {useEffect, useState} from "react";
import {Nullable} from "../types/commonTypes";
import {TableConfig} from "../types/tableConfigType";
import {getParaValueObj} from "../request/parameterRequest";
import {isNull} from "../utils/check";
import {Row, Spin} from "antd";

interface UseTableConfigPropsType{
    configParaKey:string
}

function useTableConfig<RecordType>({configParaKey}:UseTableConfigPropsType){
    /** table配置 */
    const [config, setConfig] = useState<Nullable<TableConfig<RecordType>>>(null)
    /** 获取配置 */
    useEffect(() => {
        getParaValueObj<TableConfig<RecordType>>(configParaKey).then(res => {
            if (res) {
                setConfig(res)
            }
        })
    }, [configParaKey])

    const checkConfigIsValid = ()=>{
        if (!config || isNull(config.columns)) {
            return <Row justify={"center"} align={"middle"} style={{height:'60vh'}}><Spin/></Row>
        }
    }

    return {config,checkConfigIsValid}
}
export default useTableConfig