import EditableTable from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import {useNavigate, useParams} from "react-router-dom";
import {Button, Result} from "antd";
import useTableConfig from "../hooks/useTableConfig";
import {generateBaseRequest} from "../request/config";

function DynamicEditableTableList(){
    const params = useParams()
    /** table配置 */
    const {config,requestConfig} = useTableConfig<any>({configParaKey:params.key||''})

    const methods = useTableRequest(generateBaseRequest(requestConfig||{name:''}))

    const navigate = useNavigate()

    if(!config){
        return <Result
            status="error"
            title={`暂无参数【${params.key}】配置`}
            extra={
                <Button type="primary" key="console" onClick={()=>navigate('/pageConfig/list')}>
                    去配置
                </Button>
            }
        />
    }
    if(!requestConfig?.name){
        return <Result
            status="error"
            title={`数据请求参数【requestConfig】未配置`}
            extra={
                <Button type="primary" key="console" onClick={()=>navigate('/pageConfig/list')}>
                    去配置
                </Button>
            }
        />
    }

    return <>
        <EditableTable<any>
            defaultAddRecord={{}}
            {...config}
            {...methods}
        />
    </>
}

export default DynamicEditableTableList