import EditableTable from "../../components/EditableTable";
import {baseFloorElementRequest, FloorElementType, PageFloorType} from "../../request/pageRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {showFailMessage} from "../../utils/message";
import useTableConfig from "../../hooks/useTableConfig";
import FormItem from "antd/es/form/FormItem";
import CssPropertyEditor from "../../components/form/CssPropertyEditor";
import {Select} from "antd";

interface FloorElementListPropsType{
    pageFloor:PageFloorType
}

function FloorElementList({pageFloor}:FloorElementListPropsType) {

    const {config,checkConfigIsValid} = useTableConfig<FloorElementType>({configParaKey:'floorElement_list_page_config'})

    const {onGetData,onAddRecord,onModifyRecord,onDeleteRecord} = useTableRequest<FloorElementType,'id'>({
        ...baseFloorElementRequest,
        getList:(params)=>{
            if(!pageFloor.id) {
                showFailMessage("未指定楼层")
                return Promise.reject()
            }
                return baseFloorElementRequest.getList({
                    ...params,
                    pageFloorId:pageFloor.id,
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
        defaultAddRecord={{pageFloorId:pageFloor.id}}
        {...config}
        formNodeConfig={{
            elementStyle: <FormItem shouldUpdate={(prevValues, curValues) => prevValues.elementType !== curValues.elementType}>
                {(form) => {
                    return <FormItem name={'elementStyle'} label={'元素样式'} labelCol={config?.formLabelCol}>
                        <CssPropertyEditor type={form.getFieldValue('elementType')}/>
                    </FormItem>
                }}
            </FormItem>,
            tag:<FormItem name={'tag'} label={'标签'}>
                <Select options={pageFloor.tags?.split(',').filter(n=>n).map(item=>{
                    return {
                        label:item,
                        value:item
                    }
                })||[]}/>
            </FormItem>
        }}
    />
}


export default FloorElementList
