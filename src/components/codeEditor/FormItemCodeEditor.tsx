import CodeEditor, { type CodeEditorProps} from "./index";
import {DrawerProps} from "antd/lib/drawer";
import {useState} from "react";
import {Button, Drawer, Row, Space} from "antd";

interface FormItemCodeEditorPropsType extends DrawerProps,Omit<CodeEditorProps, 'height'>{
}

function FormItemCodeEditor(props: FormItemCodeEditorPropsType){
    const [drawerVisible, setDrawerVisible] = useState(false)

    const handleCloseDrawer = () => {
        setDrawerVisible(false)
    }

    return <div>
        <Button onClick={() => setDrawerVisible(true)}>点击编辑</Button>
        <Drawer {...props} width={props.width||'70vw'} title={'编辑'} open={drawerVisible} onClose={handleCloseDrawer}
                footer={<Row justify={"end"}>
                    <Space>
                        <Button type={"primary"} onClick={handleCloseDrawer}>确定</Button>
                    </Space>
                </Row>}>
            <CodeEditor value={props.value} onChange={props.onChange}/>
        </Drawer>
    </div>
}

export default FormItemCodeEditor