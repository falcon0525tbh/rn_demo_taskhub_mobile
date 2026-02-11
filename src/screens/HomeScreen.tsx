import { taskApi, useCreateTaskMutation, useGetAllTasksQuery, useUpdateTaskMutation } from '@api/taskApi';
import { useGetUsersQuery } from '@api/userApi';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DatePicker from 'react-native-date-picker';
import { ActivityIndicator, Button, Dialog, Menu, Portal, TextInput } from 'react-native-paper';
import { useDispatch } from 'react-redux';
import { TaskPriority } from '../enums/TaskPriority';
import { TaskStatus } from '../enums/TaskStatus';
import { setToken } from '../slices/authSlice';
import { Task } from '../types/task';


const HomeScreen = () => {
    const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);
    //api
    const {data, isLoading, isFetching, error, refetch} = useGetAllTasksQuery({page: 1, pageSize: 20, orderByDesc: true});
    const [createTask, {isLoading: isCreating}] = useCreateTaskMutation();
    const [updateTask, {isLoading: isUpdating}] = useUpdateTaskMutation();
    const { data: users } = useGetUsersQuery();
    //dialog
    const [creatingVisible, setCreatingVisible] = React.useState(false);
    const [editingVisible, setEditingVisible] = React.useState(false);
    const [editingTaskId, setEditingTaskId] = React.useState<string | null>(null);
    const [selectedAssigneeId, setSelectedAssigneeId] = React.useState<string | null>(null);
    const [assigneeMenuVisible, setAssigneeMenuVisible] = React.useState(false);
    const [selectedStatus, setSelectedStatus] = React.useState<TaskStatus | null>(null);
    const [selectedPriority, setSelectedPriority] = React.useState<TaskPriority | null>(null);
    const [statusMenuVisible, setStatusMenuVisible] = React.useState(false);
    const [priorityMenuVisible, setPriorityMenuVisible] = React.useState(false);
    const [datePickerOpen, setDatePickerOpen] = React.useState(false);
    const [dueDate, setDueDate] = React.useState<Date | null>(null);
    const [dialogTitle, setDialogTitle] = React.useState('');
    const [dialogDesc, setDialogDesc] = React.useState('');

    const dispatch = useDispatch();
    const navigation = useNavigation();

    const statusOptions = Object.values(TaskStatus)
        .filter((v) => typeof v === 'number')
        .map((v) => ({ value: v as TaskStatus, label: TaskStatus[v as TaskStatus] }));

    const priorityOptions = Object.values(TaskPriority)
        .filter((v) => typeof v === 'number')
        .map((v) => ({ value: v as TaskPriority, label: TaskPriority[v as TaskPriority] }));
    
    const minDate = React.useMemo(() => {
        const d = new Date();
        d.setHours(0,0,0,0);
        return d;
    }, []);
    
    React.useEffect(() => {
    console.log('[users data]', users);
    }, [users]);

    React.useEffect(() => {
        AsyncStorage.getItem('userId').then(setCurrentUserId);
    }, []);

    React.useEffect(() => {
    if (currentUserId) refetch();
    }, [currentUserId, refetch]);

    if (isLoading) {
        return <ActivityIndicator style={styles.center} />;
    }
    
    if(error) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>Error loading tasks</Text>
                <Text style={styles.link} onPress={refetch}>Retry</Text>
            </View>
        );
    }

    const handleCreate = () => {
        setDialogTitle('');
        setDialogDesc('');
        setSelectedPriority(TaskPriority.Low);
        setSelectedAssigneeId( null);
        setDueDate(new Date());
        setCreatingVisible(true);
    }
    

    const handleCreateTask = async () => {
        await createTask({
            title: dialogTitle,
            description: dialogDesc || undefined,
            priority: selectedPriority ?? undefined,
            dueDate: dueDate? dueDate.toISOString() : new Date().toISOString(),
            assigneeId: selectedAssigneeId ?? undefined,
        }).unwrap();
        setCreatingVisible(false);
        refetch();
    }

    const handleEdit = (task: Task) => {
        setEditingTaskId(task.id);
        setDialogTitle(task.title ?? '');
        setDialogDesc(task.description ?? '');
        setSelectedStatus(task.status as TaskStatus);
        setSelectedPriority(task.priority as TaskPriority);
        setSelectedAssigneeId(task.assigneeId ?? null);
        setDueDate(task.dueDate ? new Date(task.dueDate) : null);
        setEditingVisible(true);
    }

    const handleUpdateTask = async () => {
        await updateTask({
            id: editingTaskId!,
            title: dialogTitle || undefined,
            description: dialogDesc || undefined,
            status: selectedStatus ?? undefined,
            priority: selectedPriority ?? undefined,
            dueDate: dueDate ? dueDate.toISOString() : undefined,
            assigneeId: selectedAssigneeId ?? undefined,
        }).unwrap();
        setEditingVisible(false);
        refetch();
    }
    const handleUpdateStatus = async (taskId: string, status: TaskStatus) => {
        await updateTask({
            id: taskId,
            status: status,
        }).unwrap();
        refetch();
    };

    const handleLogout = async () => {
        await AsyncStorage.removeItem('authToken');
        dispatch(setToken(null));
        dispatch(taskApi.util.resetApiState());
    };

    const getStatusColor = (status: TaskStatus) => {
        switch (status) {
            case TaskStatus.New:
                return '#1e3a8a';
            case TaskStatus.InProgress:
            case TaskStatus.UAT:
                return '#b45309';
            case TaskStatus.Completed:
                return '#0fb603';
            default:
                return '#1f2937';
        }
    };
    
    return (
        <>
            <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
                <Text style={styles.btnText}>Create</Text>
            </TouchableOpacity>
            <FlatList
                style={styles.list}
                data={data?.list ?? []}
                keyExtractor={item => item.id}
                refreshControl={
                    <RefreshControl refreshing={isFetching} onRefresh={refetch} tintColors={['#93c5fd']}/>
                }
                renderItem={({item}) => {
                    const statusNum = item.status as TaskStatus;
                    return (
                        <View style={[styles.card, {backgroundColor: getStatusColor(statusNum)}]}>
                            <Text style={styles.title}>{item.title}</Text>
                            {item.description ? <Text style={styles.desc}>{item.description}</Text> : null}
                            <Text style={styles.meta}>状态: {TaskStatus[item.status as TaskStatus] ?? ''} </Text>
                            {item.status !== TaskStatus.Completed && item.status !== TaskStatus.Closed ? (
                                <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                                    <TouchableOpacity
                                        style={styles.statusBtn}
                                        onPress={() => handleUpdateStatus(item.id, TaskStatus.InProgress )}
                                    >
                                    <Text style={styles.desc}>InProgress</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.statusBtn}
                                        onPress={() => handleUpdateStatus(item.id, TaskStatus.UAT )}
                                    >
                                    <Text style={styles.desc}>UAT</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.statusBtn}
                                        onPress={() => handleUpdateStatus(item.id, TaskStatus.Completed )}
                                    >
                                    <Text style={styles.desc}>Completed</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : null}
                            {item.status === TaskStatus.Completed && item.createdBy === currentUserId ? (
                                <TouchableOpacity
                                    style={[styles.statusBtnClosed, { marginTop: 6 }]}
                                    onPress={() => handleUpdateStatus(item.id, TaskStatus.Closed)}
                                >
                                    <Text style={styles.desc}>Closed</Text>
                                </TouchableOpacity>
                            ) : null}
                            <Text style={styles.meta}>优先级: {TaskPriority[item.priority as TaskPriority] ?? ''}</Text>
                            <Text style={styles.meta}>建立者: {item.createdByName ?? ''}</Text>
                            <Text style={styles.meta}>负责人: {item.assigneeName ?? ''}</Text>
                            <Text style={styles.meta}>截止日期: {item.dueDate ?? ''}</Text>
                            <Text style={styles.meta}>建立日期: {item.createdAt ?? ''}</Text>
                            {item.status !== TaskStatus.Completed && item.status !== TaskStatus.Closed ? (
                                <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item)}>
                                    <Text style={styles.editText}>编辑任务</Text>
                                </TouchableOpacity>
                            ) : null}
                        </View>
                    );
                }}
            />
            <Portal>
                <Dialog visible={creatingVisible} onDismiss={() => setCreatingVisible(false)}>
                    <Dialog.Title>创建任务</Dialog.Title>
                    <Dialog.Content>
                        <TextInput
                            label="Title"
                            value={dialogTitle}
                            onChangeText={setDialogTitle}
                            style={{ marginBottom: 16 }}
                        />
                        <TextInput
                            label="Description"
                            value={dialogDesc}
                            onChangeText={setDialogDesc}
                            style={{ marginBottom: 16 }}
                        />
                        <Menu
                            visible={priorityMenuVisible}
                            onDismiss={() => setPriorityMenuVisible(false)}
                            anchor={
                                <Button mode="outlined" onPress={() => setPriorityMenuVisible(true)} style={{ marginTop: 12 }}>
                                {priorityOptions.find(o => o.value === selectedPriority)?.label ?? '选择优先级'}
                                </Button>
                            }>
                            {priorityOptions.map(opt => (
                                <Menu.Item
                                key={opt.value}
                                onPress={() => { setSelectedPriority(opt.value); setPriorityMenuVisible(false); }}
                                title={opt.label}
                                />
                            ))}
                        </Menu>
                        <Menu
                            visible={assigneeMenuVisible}
                            onDismiss={() => setAssigneeMenuVisible(false)}
                            anchor={
                                <Button mode="outlined" onPress={() => setAssigneeMenuVisible(true)} style={{ marginTop: 12 }}>
                                {users?.find(u => u.id === selectedAssigneeId)?.userName ?? '选择负责人'}
                                </Button>
                            }>
                            {(users ?? []).map(u => (
                                <Menu.Item
                                    key={u.id}
                                    onPress={() => { setSelectedAssigneeId(u.id); setAssigneeMenuVisible(false); }}
                                    title={u.userName}
                                />
                            ))}
                            </Menu>
                        <Button
                            mode="outlined"
                            onPress={() => setDatePickerOpen(true)}
                            style={{ marginTop: 12 }}
                            >
                            {dueDate ? dueDate.toLocaleDateString() : '选择截止日期'}
                        </Button>
                        <DatePicker
                            modal
                            open={datePickerOpen}
                            date={dueDate || new Date()}
                            minimumDate={new Date()}
                            mode="date"
                            onConfirm={(date) => { setDatePickerOpen(false); setDueDate(date); }}
                            onCancel={() => setDatePickerOpen(false)}
                            />
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={() => setCreatingVisible(false)}>
                            <Text style={styles.editText}>取消</Text>
                        </Button>
                        <Button
                            loading={isCreating}
                            onPress={async () => {
                                if(!creatingVisible) return;
                                handleCreateTask();
                            }}
                        >
                            <Text style={styles.editText}>保存</Text>
                        </Button>
                    </Dialog.Actions>
                </Dialog>
                <Dialog visible={editingVisible} onDismiss={() => setEditingVisible(false)}>
                    <Dialog.Title>编辑任务</Dialog.Title>
                    <Dialog.Content>
                        <TextInput
                            label="Title"
                            value={dialogTitle}
                            onChangeText={setDialogTitle}
                            style={{ marginBottom: 16 }}
                        />
                        <TextInput
                            label="Description"
                            value={dialogDesc}
                            onChangeText={setDialogDesc}
                            style={{ marginBottom: 16 }}
                        />
                        <Menu
                            visible={priorityMenuVisible}
                            onDismiss={() => setPriorityMenuVisible(false)}
                            anchor={
                                <Button mode="outlined" onPress={() => setPriorityMenuVisible(true)} style={{ marginTop: 12 }}>
                                {priorityOptions.find(o => o.value === selectedPriority)?.label ?? '选择优先级'}
                                </Button>
                            }>
                            {priorityOptions.map(opt => (
                                <Menu.Item
                                key={opt.value}
                                onPress={() => { setSelectedPriority(opt.value); setPriorityMenuVisible(false); }}
                                title={opt.label}
                                />
                            ))}
                        </Menu>
                        <Menu
                            visible={statusMenuVisible}
                            onDismiss={() => setStatusMenuVisible(false)}
                            anchor={
                                <Button mode="outlined" onPress={() => setStatusMenuVisible(true)} style={{ marginTop: 12 }}>
                                {statusOptions.find(o => o.value === selectedStatus)?.label ?? '选择状态'}
                                </Button>
                            }>
                            {statusOptions.map(opt => (
                                <Menu.Item
                                key={opt.value}
                                onPress={() => { setSelectedStatus(opt.value); setStatusMenuVisible(false); }}
                                title={opt.label}
                                />
                            ))}
                        </Menu>
                        <Menu
                            visible={assigneeMenuVisible}
                            onDismiss={() => setAssigneeMenuVisible(false)}
                            anchor={
                                <Button mode="outlined" onPress={() => setAssigneeMenuVisible(true)} style={{ marginTop: 12 }}>
                                {users?.find(u => u.id === selectedAssigneeId)?.userName ?? '选择负责人'}
                                </Button>
                            }>
                            {(users ?? []).map(u => (
                                <Menu.Item
                                    key={u.id}
                                    onPress={() => { setSelectedAssigneeId(u.id); setAssigneeMenuVisible(false); }}
                                    title={u.userName}
                                />
                            ))}
                            </Menu>
                        <Button
                            mode="outlined"
                            onPress={() => setDatePickerOpen(true)}
                            style={{ marginTop: 12 }}
                            >
                            {dueDate ? dueDate.toLocaleDateString() : '选择截止日期'}
                        </Button>
                        <DatePicker
                            modal
                            open={datePickerOpen}
                            date={dueDate || new Date()}
                            minimumDate={new Date()}
                            mode="date"
                            onConfirm={(date) => { setDatePickerOpen(false); setDueDate(date); }}
                            onCancel={() => setDatePickerOpen(false)}
                            />
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={() => setEditingVisible(false)}>
                            <Text style={styles.editText}>取消</Text>
                        </Button>
                        <Button
                            loading={isUpdating}
                            onPress={async () => {
                                if(!editingVisible) return;
                                handleUpdateTask();
                            }}
                        >
                            <Text style={styles.editText}>保存</Text>
                        </Button>
                    </Dialog.Actions>
                </Dialog>
            </Portal>
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.btnText}>Logout</Text>
            </TouchableOpacity>
    </>
);
};


const styles = StyleSheet.create({
    list: {flex: 1, backgroundColor: '#0d0e12', padding: 16},
    center: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24},
    error: {color: '#fca5a5', marginBottom: 8},
    link: {color: '#93c5fd'},
    card: {marginBottom: 12, padding: 12, borderRadius: 10, backgroundColor: '#1e293b'},
    title: {color: '#e2e8f0', fontSize: 16, fontWeight: '700'},
    desc: {color: '#e2e8f0', marginTop: 4},
    meta: {color: '#e2e8f0', marginTop: 4, fontSize: 12},
    empty: {color: '#e2e8f0', textAlign: 'center'},
    emptyContainer: {flexGrow: 1, justifyContent: 'center'},
    editBtn: {marginTop: 8, alignSelf: 'flex-start'},
    editText: {color: '#93c5fd', fontSize: 16, fontWeight: '700'},
    logoutBtn: { margin: 16, paddingVertical: 12, borderRadius: 10, backgroundColor: '#ff0000', alignItems: 'center'},
    createBtn: { margin: 16, paddingVertical: 12, borderRadius: 10, backgroundColor: '#22c55e', alignItems: 'center'},
    btnText: {color: '#fff', fontWeight: '700', fontSize: 16},
    statusBtn: {marginTop: 6, alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, backgroundColor: '#22c55e'},
    statusBtnClosed: {marginTop: 6, alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, backgroundColor: '#ff0000'},
});

export default HomeScreen;
