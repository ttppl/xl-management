import {baseCommandRequest, CommandType} from "../request/commandRequest";
import EditableTable, {EditableTablePropsType} from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import {Button} from "antd";
import useTableConfig from "../hooks/useTableConfig";

interface CommandListPropsType{
    parentId?:number
}

function CommandList({parentId=0,operations, header, ...props}: Partial<EditableTablePropsType<CommandType>>&CommandListPropsType) {

    /** table配置 */
    const {config,checkConfigIsValid} = useTableConfig<CommandType>({configParaKey:'command_list_page_config'})

    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<CommandType, 'id'>({
        ...baseCommandRequest,
        getAllList:(params)=>{
            return baseCommandRequest.getAllList({
                ...params,
                parentId:parentId,
                orderBy:'sortOrder,id'
            })
        },
        add:(params)=>{
            return baseCommandRequest.add({
                ...params,
                parentId:parentId
            })
        }
    })

    const getOperations: EditableTablePropsType<CommandType>['operations'] = (nodes, record, index) => {
        const opt = [...nodes,
            <Button onClick={() => {}}>运行</Button>]
        if (operations) {
            return operations(opt, record, index)
        }

        return opt
    }

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    return <>
        <EditableTable<CommandType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{sortOrder:1}}
            operations={getOperations}
            {...config}
            {...props}
            expandable={{expandedRowRender:(record)=>{
                    return <CommandList parentId={record.id}/>
                },
                defaultExpandedRowKeys:['0'],
                expandRowByClick:true
            }}
        />
    </>
}


export default CommandList