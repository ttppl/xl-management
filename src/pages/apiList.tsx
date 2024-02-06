import useTableConfig from "../hooks/useTableConfig";
import {ApiType, baseApiRequest} from "../request/apiRequest";
import useTableRequest from "../components/EditableTable/useTableRequest";
import EditableTable, {EditableTablePropsType} from "../components/EditableTable";
import {Button} from "antd";
import {useNavigate} from "react-router-dom";

function ApiList({operations, header, ...props}: Partial<EditableTablePropsType<ApiType>>) {

    const navigate = useNavigate()

    const {config, checkConfigIsValid} = useTableConfig<ApiType>({configParaKey: 'api_list_page_config'})
    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<ApiType, 'id'>({
        ...baseApiRequest,
        getList: (params) => {
            return baseApiRequest.getList({...params, orderBy: 'addTime desc'})
        }
    })

    const getOperations: EditableTablePropsType<ApiType>['operations'] = (nodes, record, index) => {
        const opt = [...nodes,
            <Button onClick={() => navigate(`/api/test/${record.id}`)}>测试</Button>]
        if (operations) {
            return operations(opt, record, index)
        }

        return opt
    }

    if (!config || checkConfigIsValid()) {
        return checkConfigIsValid() as any
    }


    return <>
        <EditableTable<ApiType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            {...config}
            {...props}
        />
    </>
}


export default ApiList
