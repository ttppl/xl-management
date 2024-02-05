import useTableConfig from "../hooks/useTableConfig";
import {baseSvgIconRequest, SvgIconType} from "../request/svgIconRequest";
import useTableRequest from "../components/EditableTable/useTableRequest";
import EditableTable, {EditableTablePropsType, EditableTableRefType} from "../components/EditableTable";
import {Button, Row} from "antd";
import {showSvgIconPreviewModal} from "../utils/antdUtil";
import {useMemo, useRef} from "react";
import Global from "../Global";
import {cloneDeep} from "lodash";

function SvgIconList({operations, header, ...props}: Partial<EditableTablePropsType<SvgIconType>>) {

    const {config, checkConfigIsValid} = useTableConfig<SvgIconType>({configParaKey: 'svgIcon_list_page_config'})
    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<SvgIconType, 'id'>({
        ...baseSvgIconRequest,
        getList: (params) => {
            return baseSvgIconRequest.getList({...params, orderBy: 'addTime desc'})
        }
    })

    const getOperations: EditableTablePropsType<SvgIconType>['operations'] = (nodes, record, index) => {
        const opt = [...nodes,
            <Button onClick={() => showSvgIconPreviewModal(record.name)}>预览</Button>]
        if (operations) {
            return operations(opt, record, index)
        }

        return opt
    }


    const tableRef = useRef<EditableTableRefType>()

    const previewColumns = useMemo(()=>{
        const cols = cloneDeep(config?.columns||[])
        cols.splice(1,0,{
            key:'preview',
            title:'图标',
            dataIndex:'name',
            width:'4rem',
            render:(txt)=>{
                return <Row justify={"center"} align={"middle"}>
                    <img src={Global.getSvgIconUrl(txt,{size:40,color:'gray'})} alt={'预览图'}/>
                </Row>
            }
        })
        return cols
    },[config?.columns])

    if (!config || checkConfigIsValid()) {
        return checkConfigIsValid() as any
    }



    return <>
        <EditableTable<SvgIconType>
            ref={tableRef}
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            {...config}
            columns={previewColumns}
            {...props}
        />
    </>
}


export default SvgIconList
