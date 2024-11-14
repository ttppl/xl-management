import useTableConfig from "../hooks/useTableConfig";
import {baseSvgIconRequest, SvgIconType} from "../request/svgIconRequest";
import useTableRequest from "../components/EditableTable/useTableRequest";
import EditableTable, {EditableTablePropsType} from "../components/EditableTable";
import {Button, Row} from "antd";
import {showSvgIconPreviewModal} from "../utils/antdUtil";
import React, {useMemo} from "react";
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


    const previewColumns = useMemo(() => {
        const cols = cloneDeep(config?.columns || [])
        cols.splice(1, 0, {
            key: 'preview',
            title: '预览',
            dataIndex: 'preview' as any,
            width: '4rem',
            render: (txt,record) => {
                return <Row justify={"center"} align={"middle"}>
                    <img style={{border:'1px solid black'}} src={Global.getSvgIconUrl(record.name, {size: 40,noCache:true})} alt={'预览图'}/>
                </Row>
            }
        })
        return cols
    }, [config?.columns])

    if (!config || checkConfigIsValid()) {
        return checkConfigIsValid() as any
    }


    return <>
        <EditableTable<SvgIconType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            header={header}
            {...config}
            columns={previewColumns}
            {...props}
        />
    </>
}


export default SvgIconList
