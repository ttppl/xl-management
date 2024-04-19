import {BaseFormItemPropsType} from "../../../../types/commonTypes";
import {Button, Card, Drawer, Input, Modal, Row, Space, Tabs} from "antd";
import {useEffect, useState} from "react";
import {
    deleteArrayItem,
    getParsedJsonAsync,
    getStringifyJson,
    moveArrayItem,
    replaceArrayItem
} from "../../../../utils/common";
import CodeEditor from "../../../codeEditor";
import Icon from "../../../Icon";
import {uniqueId} from "lodash";
import TextArea from "antd/es/input/TextArea";

type UtilFileType = {
    /** 文件名 */
    name: string,
    /** 代码 */
    code: string,
    /** 是否使用es */
    module?: boolean,
    key?: string
}

function FilesEditor({value, onChange}: BaseFormItemPropsType) {
    const [visible, setVisible] = useState(false)
    const [files, setFiles] = useState<UtilFileType[]>([])
    useEffect(() => {
        if (visible) {
            setFiles(getParsedJsonAsync(value, []).map((file: any, index) => ({
                ...file,
                key: uniqueId()
            })))
        }
    }, [visible, value])
    useEffect(() => {
        if (!visible) {
            onChange?.(getStringifyJson(files.map(file=>{
                delete file.key
                return file
            })))
        }
    }, [visible, files])

    const handleChangeName = (files:UtilFileType[],name: string, index: number) => {
        console.log(files,name,index)
        setFiles(replaceArrayItem(files, {
            ...files[index],
            name
        }, index))
    }
    const handleChangeCode = (files:UtilFileType[],code: string, index: number) => {
        console.log(files,code,index)
        setFiles(replaceArrayItem(files, {
            ...files[index],
            code
        }, index))
    }

    const handleEdit = (targetKey: string, action: 'add' | 'remove') => {
        if (action === 'add') {
            setFiles([...files, {
                name: 'newFile',
                code: '',
                module: false,
                key: uniqueId()
            }])
        } else {
            const index = files.findIndex(file => file.key === targetKey)
            Modal.confirm({
                title: '删除后无法恢复，确认删除吗？',
                onOk: () => setFiles(deleteArrayItem(files, index))
            })
        }
    };

    const handleMove = (files:UtilFileType[],sourceIndex: number, targetIndex: number) => {
        setFiles(moveArrayItem(files, sourceIndex, targetIndex))
    }

    return <>
        <Button onClick={() => setVisible(true)}>编辑</Button>
        <Drawer open={visible} onClose={() => setVisible(false)} width={'80vw'}>
            <Tabs type={'editable-card'}
                  items={files.map((file, index) => ({
                      label: <Space>
                          {index > 0 && <Icon name={'left'} size={20} title={'左移'}
                                              onClick={() => handleMove(files,index, index - 1)}/>}
                          <Input style={{minWidth: '100px'}} value={file.name}
                                 onChange={(e) => handleChangeName(files,e.target.value, index)}/>
                          {index < (files.length - 1) && <Icon name={'right'} size={20} title={'右移'}
                                                               onClick={() => handleMove(files,index, index + 1)}/>}
                      </Space>,
                      key: file.key||`${file.name}-${index}`,
                      children: <TextArea autoSize={{minRows:8}} value={file.code} onChange={e => handleChangeCode(files,e.target.value, index)}/> //<CodeEditor value={file.code} onChange={code => handleChangeCode(files,code, index)}/>
                  }))}
                  onEdit={handleEdit as any}
            />
            {/*<Space style={{marginBottom:'10px'}}>*/}
            {/*    {files.map((file,index)=><div key={index} onClick={()=>handleEdit(file)}>*/}
            {/*        {editingFile?file.name&&<Input value={file.name} onChange={(e) => handleChangeName(e.target.value, index)}/>:*/}
            {/*        <span>{file.name}</span>}*/}
            {/*    </div>)}*/}
            {/*</Space>*/}
            {/*<div>*/}
            {/*    <CodeEditor value={code} onChange={setCode}/>*/}
            {/*</div>*/}
        </Drawer>
    </>
}

export default FilesEditor