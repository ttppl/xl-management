import EditableTable from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import {useParams} from "react-router-dom";
import {Button, Result} from "antd";
import useTableConfig from "../hooks/useTableConfig";
import {generateBaseRequest} from "../request/config";

function DynamicEditableTableList(){
    const params = useParams()
    /** table配置 */
    const {config} = useTableConfig<any>({configParaKey:params.key||''})

    const methods = useTableRequest(generateBaseRequest({name:(params.key||'').split('_')[0]}))


    if(!config){
        return <Result
            status="error"
            title={`暂无参数【${params.configPara}】配置`}
            extra={
                <Button type="primary" key="console">
                    去配置
                </Button>
            }
        />
    }

    return <>
        <EditableTable<any>
            defaultAddRecord={{}}
            {...methods}
            {...config}
        />
    </>
}

export default DynamicEditableTableList