import EditableTable from "../../components/EditableTable";
import {baseFloorElementRequest, FloorElementType} from "../../request/pageConfigRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {showFailMessage} from "../../utils/message";
import useTableConfig from "../../hooks/useTableConfig";

interface FloorElementListPropsType{
    pageFloorId:number
}

function FloorElementList({pageFloorId}:FloorElementListPropsType) {

    const {config,checkConfigIsValid} = useTableConfig<FloorElementType>({configParaKey:'floorElement_list_page_config'})

    const {onGetData,onAddRecord,onModifyRecord,onDeleteRecord} = useTableRequest<FloorElementType,'id'>({
        ...baseFloorElementRequest,
        getList:(params)=>{
            if(!pageFloorId) {
                showFailMessage("未指定楼层")
                return Promise.reject()
            }
                return baseFloorElementRequest.getList({
                    ...params,
                    pageFloorId,
                })
        }
    })

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    return <EditableTable<FloorElementType>
        onGetData={onGetData}
        onAddRecord={onAddRecord}
        onModifyRecord={onModifyRecord}
        onDeleteRecord={onDeleteRecord}
        defaultAddRecord={{pageFloorId}}
        {...config}
    />
}


export default FloorElementList
