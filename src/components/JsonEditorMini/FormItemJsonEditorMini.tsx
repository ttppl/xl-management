import JsonEditorMini, {JsonEditorMiniPropsType, JsonEditorMiniRefType} from "./index";
import {DrawerProps} from "antd/lib/drawer";
import {useRef, useState} from "react";
import {Button, Drawer, Row, Space} from "antd";

interface FormItemJsonEditorMiniPropsType extends DrawerProps,JsonEditorMiniPropsType{
    buttonLabel?:string
}

function FormItemJsonEditorMini(props: FormItemJsonEditorMiniPropsType){
    const [drawerVisible, setDrawerVisible] = useState(false)
    const ref = useRef<JsonEditorMiniRefType>(null)

    const handleCloseDrawer = () => {
        setDrawerVisible(false)
        props.onChange?.(ref.current?.getJsonString()||'')
    }

    return <div>
        <Button onClick={() => setDrawerVisible(true)}>{props.buttonLabel||'点击编辑'}</Button>
        <Drawer {...props} width={props.width||'70vw'} title={'JSON编辑'} open={drawerVisible} onClose={handleCloseDrawer}
                footer={<Row justify={"end"}>
                    <Space>
                        <Button type={"primary"} onClick={handleCloseDrawer}>确定</Button>
                    </Space>
                </Row>}>
            <JsonEditorMini value={props.value} ref={ref} template={props.template}/>
        </Drawer>
    </div>
}

export default FormItemJsonEditorMini