/* eslint-disable @typescript-eslint/naming-convention */
import * as vscode from 'vscode';
import * as RTOSCommon from './rtos-common';

type TaskState =
    | 'Running'
    | 'Ready'
    | 'Exit'
    | 'Suspend'
    | 'Delay'
    | 'Pend'
    | 'PendTime'
    | 'Unknown';

const TaskTableItems: { [key: string]: RTOSCommon.DisplayColumnItem } = {
    id: {
        width: 1,
        headerRow1: 'Task',
        headerRow2: 'ID',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
        colGapAfter: 1,
    },
    name: {
        width: 3,
        headerRow1: 'Task',
        headerRow2: 'Name',
    },
    address: {
        width: 2,
        headerRow1: '',
        headerRow2: 'Address',
    },
    state: {
        width: 2,
        headerRow1: '',
        headerRow2: 'State',
    },
    priority: {
        width: 1,
        headerRow1: '',
        headerRow2: 'Priority',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
        colGapAfter: 1,
    },
    pend: {
        width: 3,
        headerRow1: '',
        headerRow2: 'Pending',
    },
    stack: {
        width: 4,
        headerRow1: 'Stack',
        headerRow2: 'Usage',
        colType: RTOSCommon.ColTypeEnum.colTypePercentage,
    },
};

const SemaphoreTableItems: { [key: string]: RTOSCommon.DisplayColumnItem } = {
    id: {
        width: 1,
        headerRow1: '',
        headerRow2: 'ID',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
        colGapAfter: 1,
    },
    address: {
        width: 2,
        headerRow1: '',
        headerRow2: 'Address',
    },
    count: {
        width: 1,
        headerRow1: '',
        headerRow2: 'Count',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
    },
    max: {
        width: 1,
        headerRow1: '',
        headerRow2: 'Max',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
        colGapAfter: 1,
    },
    waiting: {
        width: 4,
        headerRow1: 'Waiting',
        headerRow2: 'Tasks',
    },
};

const MutexTableItems: { [key: string]: RTOSCommon.DisplayColumnItem } = {
    id: {
        width: 1,
        headerRow1: '',
        headerRow2: 'ID',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
        colGapAfter: 1,
    },
    address: {
        width: 2,
        headerRow1: '',
        headerRow2: 'Address',
    },
    owner: {
        width: 2,
        headerRow1: '',
        headerRow2: 'Owner',
    },
    count: {
        width: 1,
        headerRow1: '',
        headerRow2: 'Count',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
        colGapAfter: 1,
    },
    waiting: {
        width: 4,
        headerRow1: 'Waiting',
        headerRow2: 'Tasks',
    },
};

const TaskTableItemNames: string[] = Object.keys(TaskTableItems);
const SemaphoreTableItemNames: string[] = Object.keys(SemaphoreTableItems);
const MutexTableItemNames: string[] = Object.keys(MutexTableItems);

const QueueTableItems: { [key: string]: RTOSCommon.DisplayColumnItem } = {
    id: {
        width: 1,
        headerRow1: '',
        headerRow2: 'ID',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
        colGapAfter: 1,
    },
    name: {
        width: 3,
        headerRow1: 'Queue',
        headerRow2: 'Name',
    },
    length: {
        width: 1,
        headerRow1: '',
        headerRow2: 'Len',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
    },
    size: {
        width: 1,
        headerRow1: '',
        headerRow2: 'Size',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
        colGapAfter: 1,
    },
    msg: {
        width: 1,
        headerRow1: '',
        headerRow2: 'Msg',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
    },
    free: {
        width: 1,
        headerRow1: '',
        headerRow2: 'Free',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
        colGapAfter: 1,
    },
    rwait: {
        width: 3,
        headerRow1: 'Waiting',
        headerRow2: 'Readers',
    },
    wwait: {
        width: 3,
        headerRow1: 'Waiting',
        headerRow2: 'Writers',
    },
};
const QueueTableItemNames: string[] = Object.keys(QueueTableItems);

const MemboxTableItems: { [key: string]: RTOSCommon.DisplayColumnItem } = {
    address: {
        width: 2,
        headerRow1: '',
        headerRow2: 'Address',
    },
    blkSize: {
        width: 1,
        headerRow1: 'Block',
        headerRow2: 'Size',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
    },
    blkNum: {
        width: 1,
        headerRow1: 'Total',
        headerRow2: 'Blocks',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
    },
    allocated: {
        width: 1,
        headerRow1: '',
        headerRow2: 'Alloc',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
    },
    freeCnt: {
        width: 1,
        headerRow1: '',
        headerRow2: 'Free',
        colType: RTOSCommon.ColTypeEnum.colTypeNumeric,
        colGapAfter: 1,
    },
    usage: {
        width: 1,
        headerRow1: 'Pool',
        headerRow2: 'Usage',
        colType: RTOSCommon.ColTypeEnum.colTypePercentage,
    },
};
const MemboxTableItemNames: string[] = Object.keys(MemboxTableItems);

export class RTOSLiteOS extends RTOSCommon.RTOSBase {
    private static readonly MAX_SEM_COUNT = 128;
    private static readonly MAX_MUX_COUNT = 128;
    private static readonly MAX_QUEUE_COUNT = 128;

    private taskCBArray: RTOSCommon.RTOSVarHelperMaybe;
    private taskMaxNum: RTOSCommon.RTOSVarHelperMaybe;
    private losTask: RTOSCommon.RTOSVarHelperMaybe;
    private allSem: RTOSCommon.RTOSVarHelperMaybe;
    private allMux: RTOSCommon.RTOSVarHelperMaybe;
    private allQueue: RTOSCommon.RTOSVarHelperMaybe;
    private memboxHead: RTOSCommon.RTOSVarHelperMaybe;
    private semLimit: RTOSCommon.RTOSVarHelperMaybe;
    private muxLimit: RTOSCommon.RTOSVarHelperMaybe;
    private queueLimit: RTOSCommon.RTOSVarHelperMaybe;
    private taskPendListOffset: string | undefined;
    private stringCache: Map<number, string> = new Map();

    private threads: RTOSCommon.RTOSThreadInfo[] = [];
    private semaphores: RTOSCommon.RTOSDisplayInfo[] = [];
    private mutexes: RTOSCommon.RTOSDisplayInfo[] = [];
    private queues: RTOSCommon.RTOSDisplayInfo[] = [];
    private memboxes: RTOSCommon.RTOSDisplayInfo[] = [];
    private semWaiters: Map<string, string[]> = new Map();
    private muxWaiters: Map<string, string[]> = new Map();

    constructor(public session: vscode.DebugSession) {
        super(session, 'LiteOS');
    }

    public async tryDetect(useFrameId: number): Promise<RTOSCommon.RTOSBase> {
        this.progStatus = 'stopped';
        try {
            if (this.status === 'none') {
                console.log('[RTOSLiteOS] tryDetect started, frameId=' + useFrameId);

                // Try multiple key symbols to detect LiteOS. Use optional=true for each
                // so a missing symbol does not abort the entire detection.
                this.taskCBArray = await this.getVarIfEmpty(
                    this.taskCBArray,
                    useFrameId,
                    'g_taskCBArray',
                    true,
                );
                console.log('[RTOSLiteOS] g_taskCBArray = ' + (this.taskCBArray?.value ?? 'null'));

                this.taskMaxNum = await this.getVarIfEmpty(
                    this.taskMaxNum,
                    useFrameId,
                    'g_taskMaxNum',
                    true,
                );
                console.log('[RTOSLiteOS] g_taskMaxNum = ' + (this.taskMaxNum?.value ?? 'null'));

                this.losTask = await this.getVarIfEmpty(
                    this.losTask,
                    useFrameId,
                    'g_losTask',
                    true,
                );
                console.log('[RTOSLiteOS] g_losTask = ' + (this.losTask?.value ?? 'null'));

                this.allSem = await this.getVarIfEmpty(
                    this.allSem,
                    useFrameId,
                    'g_allSem',
                    true,
                );

                this.allMux = await this.getVarIfEmpty(
                    this.allMux,
                    useFrameId,
                    'g_allMux',
                    true,
                );

                this.allQueue = await this.getVarIfEmpty(
                    this.allQueue,
                    useFrameId,
                    'g_allQueue',
                    true,
                );

                this.memboxHead = await this.getVarIfEmpty(
                    this.memboxHead,
                    useFrameId,
                    'g_memBoxHead',
                    true,
                );

                this.semLimit = await this.getVarIfEmpty(
                    this.semLimit,
                    useFrameId,
                    'LOSCFG_BASE_IPC_SEM_LIMIT',
                    true,
                );

                this.muxLimit = await this.getVarIfEmpty(
                    this.muxLimit,
                    useFrameId,
                    'LOSCFG_BASE_IPC_MUX_LIMIT',
                    true,
                );

                this.queueLimit = await this.getVarIfEmpty(
                    this.queueLimit,
                    useFrameId,
                    'LOSCFG_BASE_IPC_QUEUE_LIMIT',
                    true,
                );

                // If any core symbol is found, assume LiteOS is present
                if (this.taskCBArray || this.taskMaxNum || this.losTask) {
                    this.status = 'initialized';
                    console.log('[RTOSLiteOS] Detection SUCCESS');
                } else {
                    this.status = 'failed';
                    this.failedWhy = new Error(
                        'LiteOS not detected: symbols g_taskCBArray, g_taskMaxNum, g_losTask not found',
                    );
                    console.log('[RTOSLiteOS] Detection FAILED: no symbols found');
                }
            }
            return this;
        } catch (e) {
            console.log('[RTOSLiteOS] Detection FAILED with exception: ', e);
            if (e instanceof RTOSCommon.ShouldRetry) {
                console.error(e.message);
            } else {
                this.status = 'failed';
                this.failedWhy = e;
            }
            return this;
        }
    }

    public refresh(frameId: number): Promise<void> {
        return new Promise<void>((resolve) => {
            if (this.progStatus !== 'stopped') {
                resolve();
                return;
            }

            const doRefresh = async () => {
                const refreshStart = Date.now();
                const timings: string[] = [];
                const recordTiming = (name: string, start: number) => {
                    const text = `${name}=${Date.now() - start}ms`;
                    timings.push(text);
                    console.log(`[RTOSLiteOS] refresh section complete: ${text}`);
                };
                try {
                    if (this.taskCBArray && this.taskMaxNum) {
                        this.reportProgress('Reading LiteOS tasks');
                        const start = Date.now();
                        const numTasksStr = await this.taskMaxNum?.getValue(frameId);
                        const numTasks = parseInt(numTasksStr ?? '') || 0;
                        await this.getTaskInfo(numTasks, frameId);
                        recordTiming('tasks', start);
                    } else if (this.losTask) {
                        // Fallback: show only the current running task
                        this.reportProgress('Reading current LiteOS task');
                        const start = Date.now();
                        await this.getCurrentTaskInfo(frameId);
                        recordTiming('currentTask', start);
                    }

                    if (this.allSem) {
                        this.reportProgress('Reading LiteOS semaphores');
                        const start = Date.now();
                        await this.getSemaphoreInfo(frameId);
                        recordTiming('semaphores', start);
                    }

                    if (this.allMux) {
                        this.reportProgress('Reading LiteOS mutexes');
                        const start = Date.now();
                        await this.getMutexInfo(frameId);
                        recordTiming('mutexes', start);
                    }

                    if (this.allQueue) {
                        this.reportProgress('Reading LiteOS queues');
                        const start = Date.now();
                        await this.getQueueInfo(frameId);
                        recordTiming('queues', start);
                    }

                    if (this.memboxHead) {
                        this.reportProgress('Reading LiteOS memory boxes');
                        const start = Date.now();
                        await this.getMemboxInfo(frameId);
                        recordTiming('memboxes', start);
                    }
                } catch (e) {
                    console.error('RTOSLiteOS.refresh() failed: ', e);
                }
                console.log(`[RTOSLiteOS] refresh data complete: ${timings.join(', ')}, total=${Date.now() - refreshStart}ms`);
                resolve();
            };

            doRefresh();
        });
    }

    public getHTML(): RTOSCommon.HtmlInfo {
        const htmlContent: RTOSCommon.HtmlInfo = { html: '', css: '' };

        const htmlThreads = this.getHTMLThreads(TaskTableItemNames, TaskTableItems, this.threads, '');
        const htmlSemaphores = this.getHTMLTable(
            SemaphoreTableItemNames,
            SemaphoreTableItems,
            this.semaphores,
            (_) => '',
        );
        const htmlMutexes = this.getHTMLTable(MutexTableItemNames, MutexTableItems, this.mutexes, (_) => '');
        const htmlQueues = this.getHTMLTable(QueueTableItemNames, QueueTableItems, this.queues, (_) => '');
        const htmlMemboxes = this.getHTMLTable(MemboxTableItemNames, MemboxTableItems, this.memboxes, (_) => '');

        const tabs = [
            {
                title: `Tasks
                <vscode-badge appearance="secondary">
                ${this.threads.length}
                </vscode-badge>`,
            },
            {
                title: `Semaphores
                <vscode-badge appearance="secondary">
                ${this.semaphores.length}
                </vscode-badge>`,
            },
            {
                title: `Mutexes
                <vscode-badge appearance="secondary">
                ${this.mutexes.length}
                </vscode-badge>`,
            },
            {
                title: `Queues
                <vscode-badge appearance="secondary">
                ${this.queues.length}
                </vscode-badge>`,
            },
            {
                title: `Mem Boxes
                <vscode-badge appearance="secondary">
                ${this.memboxes.length}
                </vscode-badge>`,
            },
        ];

        const views = [
            {
                content:
                    this.threads.length > 0
                        ? htmlThreads.html
                        : this.getNoTasksFoundHtml().html,
            },
            {
                content: this.allSem
                    ? (this.semaphores.length > 0
                        ? htmlSemaphores.html
                        : this.getNoObjectsCreatedHtml('Semaphores', 'LOS_SemCreate()').html)
                    : this.getObjectNotAvailableHtml('Semaphores').html,
            },
            {
                content: this.allMux
                    ? (this.mutexes.length > 0
                        ? htmlMutexes.html
                        : this.getNoObjectsCreatedHtml('Mutexes', 'LOS_MuxCreate()').html)
                    : this.getObjectNotAvailableHtml('Mutexes').html,
            },
            {
                content: this.allQueue
                    ? (this.queues.length > 0
                        ? htmlQueues.html
                        : this.getNoObjectsCreatedHtml('Queues', 'LOS_QueueCreate()').html)
                    : this.getObjectNotAvailableHtml('Queues').html,
            },
            {
                content: this.memboxHead
                    ? (this.memboxes.length > 0
                        ? htmlMemboxes.html
                        : this.getNoObjectsCreatedHtml('Mem Boxes', 'LOS_MemboxInit()').html)
                    : this.getObjectNotAvailableHtml('Mem Boxes').html,
            },
        ];

        const htmlPanels = this.getHTMLPanels(tabs, views, [], true);

        htmlContent.html = htmlPanels;
        htmlContent.css = htmlThreads.css + '\n.rtos-error { color: red; font-weight: bold; }\n';

        return htmlContent;
    }

    private getNoTasksFoundHtml(): RTOSCommon.HtmlInfo {
        const hasSymbols = !!(this.taskCBArray || this.taskMaxNum || this.losTask);
        const missingSymbols = [];
        if (!this.taskCBArray) {
            missingSymbols.push('g_taskCBArray');
        }
        if (!this.taskMaxNum) {
            missingSymbols.push('g_taskMaxNum');
        }
        if (!this.losTask) {
            missingSymbols.push('g_losTask');
        }

        let extraMsg = '';
        if (hasSymbols && missingSymbols.length > 0) {
            extraMsg = `<br>Missing symbols: <code>${missingSymbols.join(', ')}</code>`;
        }

        return {
            html: `
            <div>
                <div><strong>${this.name} tasks not found</strong></div>
                <div>
                    No tasks detected, perhaps RTOS not yet initialized or tasks yet to be created.<br>
                    Call <code>LOS_TaskCreate()</code> to create them if necessary.${extraMsg}
                </div>
            </div>`,
            css: '',
        };
    }

    private getObjectNotAvailableHtml(objectName: string): RTOSCommon.HtmlInfo {
        return {
            html: `
            <div>
                <div><strong>${objectName} not available in F/W</strong></div>
                <div>
                    ${objectName} not compiled or linked into the firmware that is being debugged.
                </div>
            </div>`,
            css: '',
        };
    }

    private getNoObjectsCreatedHtml(objectName: string, createFunctionName: string): RTOSCommon.HtmlInfo {
        return {
            html: `
            <div>
                <div><strong>No ${objectName} found</strong></div>
                <div>
                    ${objectName} not created. Call <code>${createFunctionName}</code> to create them if necessary.
                </div>
            </div>`,
            css: '',
        };
    }

    private async getCurrentTaskInfo(frameId: number): Promise<void> {
        const threads: RTOSCommon.RTOSThreadInfo[] = [];
        this.semWaiters = new Map();
        this.muxWaiters = new Map();
        this.stringCache.clear();

        try {
            const taskObj = await this.getExprValChildrenObj('g_losTask.runTask', frameId);
            if (!taskObj || typeof taskObj !== 'object' || taskObj instanceof Error) {
                this.threads = [];
                return;
            }

            const task = taskObj as RTOSCommon.RTOSStrToValueMap;
            const taskID = parseInt(task['taskID']?.val ?? '-1');
            const name = await this.getStringValue(task['taskName']?.val, 'g_losTask.runTask->taskName', frameId);
            const taskStatus = parseInt(task['taskStatus']?.val ?? '') || 0;
            const state = this.taskState(taskStatus);
            const priority = task['priority']?.val ?? '?';

            const stackInfo = this.getStackInfo(task);
            let stackUsedText: string | undefined = '?';
            let stackUsedPercent: number | undefined = undefined;
            if (stackInfo.stackUsed !== undefined && stackInfo.stackSize !== undefined) {
                stackUsedText = `${stackInfo.stackUsed} / ${stackInfo.stackSize}`;
                stackUsedPercent = Math.round((stackInfo.stackUsed / stackInfo.stackSize) * 100);
            }

            // Resolve the pending object for PEND tasks
            let pendText = '-';
            if ((taskStatus & 0x0008) || (taskStatus & 0x0080)) {
                const taskSemRaw = task['taskSem']?.val;
                const taskMuxRaw = task['taskMux']?.val;
                if (taskSemRaw && RTOSLiteOS.parseAddr(taskSemRaw) !== 0) {
                    try {
                        const semIdStr = await this.getExprVal(`((LosSemCB*)${taskSemRaw})->semID`, frameId);
                        pendText = 'Sem ' + (semIdStr ?? '?');
                    } catch {
                        pendText = 'Sem ' + taskSemRaw;
                    }
                } else if (taskMuxRaw && RTOSLiteOS.parseAddr(taskMuxRaw) !== 0) {
                    try {
                        const muxIdStr = await this.getExprVal(`((LosMuxCB*)${taskMuxRaw})->muxID`, frameId);
                        pendText = 'Mux ' + (muxIdStr ?? '?');
                    } catch {
                        pendText = 'Mux ' + taskMuxRaw;
                    }
                }
            }

            threads.push({
                display: {
                    id: { text: taskID.toString() },
                    name: { text: name },
                    address: { text: '?' },
                    state: { text: state },
                    priority: { text: priority },
                    pend: { text: pendText },
                    stack: { text: stackUsedText, value: stackUsedPercent },
                },
                stackInfo,
                running: true,
            });

            const taskSem = task['taskSem']?.val;
            if (taskSem && RTOSLiteOS.parseAddr(taskSem) !== 0) {
                const list = this.semWaiters.get(taskSem) || [];
                list.push(name);
                this.semWaiters.set(taskSem, list);
            }

            const taskMux = task['taskMux']?.val;
            if (taskMux && RTOSLiteOS.parseAddr(taskMux) !== 0) {
                const list = this.muxWaiters.get(taskMux) || [];
                list.push(name);
                this.muxWaiters.set(taskMux, list);
            }
        } catch (e) {
            console.error('RTOSLiteOS.getCurrentTaskInfo() failed:', e);
        }

        this.threads = threads;
    }

    private async getTaskInfo(numTasks: number, frameId: number): Promise<void> {
        const threads: RTOSCommon.RTOSThreadInfo[] = [];
        this.semWaiters = new Map();
        this.muxWaiters = new Map();
        this.stringCache.clear();

        let runTaskID = -1;
        try {
            const runTaskAddr = await this.getExprVal('g_losTask.runTask', frameId);
            if (runTaskAddr && RTOSLiteOS.parseAddr(runTaskAddr) !== 0) {
                const runTaskIDStr = await this.getExprVal('g_losTask.runTask->taskID', frameId);
                runTaskID = runTaskIDStr ? parseInt(runTaskIDStr) : -1;
            }
        } catch (e) {
            // ignore
        }

        for (let i = 0; i < numTasks; i++) {
            const taskExpr = `g_taskCBArray[${i}]`;

            try {
                const taskObj = await this.getExprValChildrenObj(taskExpr, frameId);

                if (!taskObj || typeof taskObj !== 'object' || taskObj instanceof Error) {
                    continue;
                }

                const task = taskObj as RTOSCommon.RTOSStrToValueMap;
                const taskStatus = parseInt(task['taskStatus']?.val ?? '') || 0;

                if (taskStatus & 0x0001) {
                    // OS_TASK_STATUS_UNUSED
                    continue;
                }

                const taskID = parseInt(task['taskID']?.val ?? '-1');
                const name = await this.getStringValue(task['taskName']?.val, `${taskExpr}.taskName`, frameId);
                const state = this.taskState(taskStatus);
                const priority = task['priority']?.val ?? '?';

                const stackInfo = this.getStackInfo(task);
                let stackUsedText: string | undefined = '?';
                let stackUsedPercent: number | undefined = undefined;
                if (stackInfo.stackUsed !== undefined && stackInfo.stackSize !== undefined) {
                    stackUsedText = `${stackInfo.stackUsed} / ${stackInfo.stackSize}`;
                    stackUsedPercent = Math.round((stackInfo.stackUsed / stackInfo.stackSize) * 100);
                }

                let addressHexString = '?';
                try {
                    const taskAddrStr = await this.getExprVal(`&${taskExpr}`, frameId);
                    if (taskAddrStr) {
                        addressHexString = RTOSCommon.hexFormat(RTOSLiteOS.parseAddr(taskAddrStr));
                    }
                } catch (e) {
                    // ignore
                }

                const running = taskID === runTaskID;

                // Resolve the pending object (semaphore or mutex) for PEND tasks
                let pendText = '-';
                if ((taskStatus & 0x0008) || (taskStatus & 0x0080)) { // PEND or PEND_TIME
                    const taskSemRaw = task['taskSem']?.val;
                    const taskMuxRaw = task['taskMux']?.val;
                    if (taskSemRaw && RTOSLiteOS.parseAddr(taskSemRaw) !== 0) {
                        try {
                            const semIdStr = await this.getExprVal(`((LosSemCB*)${taskSemRaw})->semID`, frameId);
                            pendText = 'Sem ' + (semIdStr ?? '?');
                        } catch {
                            pendText = 'Sem ' + taskSemRaw;
                        }
                    } else if (taskMuxRaw && RTOSLiteOS.parseAddr(taskMuxRaw) !== 0) {
                        try {
                            const muxIdStr = await this.getExprVal(`((LosMuxCB*)${taskMuxRaw})->muxID`, frameId);
                            pendText = 'Mux ' + (muxIdStr ?? '?');
                        } catch {
                            pendText = 'Mux ' + taskMuxRaw;
                        }
                    }
                }

                threads.push({
                    display: {
                        id: { text: taskID.toString() },
                        name: { text: name },
                        address: { text: addressHexString },
                        state: { text: state },
                        priority: { text: priority },
                        pend: { text: pendText },
                        stack: { text: stackUsedText, value: stackUsedPercent },
                    },
                    stackInfo,
                    running,
                });

                // Collect semaphore waiters
                const taskSem = task['taskSem']?.val;
                if (taskSem && RTOSLiteOS.parseAddr(taskSem) !== 0) {
                    const list = this.semWaiters.get(taskSem) || [];
                    list.push(name);
                    this.semWaiters.set(taskSem, list);
                }

                // Collect mutex waiters
                const taskMux = task['taskMux']?.val;
                if (taskMux && RTOSLiteOS.parseAddr(taskMux) !== 0) {
                    const list = this.muxWaiters.get(taskMux) || [];
                    list.push(name);
                    this.muxWaiters.set(taskMux, list);
                }
            } catch (e) {
                console.error(`RTOSLiteOS.getTaskInfo() failed for task ${i}:`, e);
            }
        }

        this.threads = threads;
    }

    private async getSemaphoreInfo(frameId: number): Promise<void> {
        const semaphores: RTOSCommon.RTOSDisplayInfo[] = [];
        const semCount = await this.getObjectLimit(this.semLimit, RTOSLiteOS.MAX_SEM_COUNT, frameId);

        for (let i = 0; i < semCount; i++) {
            const semExpr = `g_allSem[${i}]`;

            try {
                const semObj = await this.getExprValChildrenObj(semExpr, frameId);

                if (!semObj || typeof semObj !== 'object' || semObj instanceof Error) {
                    continue;
                }

                const sem = semObj as RTOSCommon.RTOSStrToValueMap;
                const semStat = parseInt(sem['semStat']?.val ?? '') || 0;

                if (semStat !== 1) {
                    // OS_SEM_USED = 1
                    continue;
                }

                const semID = sem['semID']?.val ?? '?';
                const count = sem['semCount']?.val ?? '?';
                const maxCount = sem['maxSemCount']?.val ?? '?';

                let addressHexString = '?';
                let semAddrStr: string | undefined;
                try {
                    semAddrStr = await this.getExprVal(`&${semExpr}`, frameId);
                    if (semAddrStr) {
                        addressHexString = RTOSCommon.hexFormat(RTOSLiteOS.parseAddr(semAddrStr));
                    }
                } catch (e) {
                    // ignore
                }

                const waiting = this.semWaiters.get(semAddrStr || '')?.join(', ') || '-';

                semaphores.push({
                    display: {
                        id: { text: semID },
                        address: { text: addressHexString },
                        count: { text: count },
                        max: { text: maxCount },
                        waiting: { text: waiting },
                    },
                });
            } catch (e) {
                console.error(`RTOSLiteOS.getSemaphoreInfo() failed for sem ${i}:`, e);
            }
        }

        this.semaphores = semaphores;
    }

    private async getMutexInfo(frameId: number): Promise<void> {
        const mutexes: RTOSCommon.RTOSDisplayInfo[] = [];
        const muxCount = await this.getObjectLimit(this.muxLimit, RTOSLiteOS.MAX_MUX_COUNT, frameId);

        for (let i = 0; i < muxCount; i++) {
            const muxExpr = `g_allMux[${i}]`;

            try {
                const muxObj = await this.getExprValChildrenObj(muxExpr, frameId);

                if (!muxObj || typeof muxObj !== 'object' || muxObj instanceof Error) {
                    continue;
                }

                const mux = muxObj as RTOSCommon.RTOSStrToValueMap;
                const muxStat = parseInt(mux['muxStat']?.val ?? '') || 0;

                if (muxStat !== 1) {
                    // OS_MUX_USED = 1
                    continue;
                }

                const muxID = mux['muxID']?.val ?? '?';
                const muxCount = mux['muxCount']?.val ?? '?';

                let addressHexString = '?';
                let muxAddrStr: string | undefined;
                try {
                    muxAddrStr = await this.getExprVal(`&${muxExpr}`, frameId);
                    if (muxAddrStr) {
                        addressHexString = RTOSCommon.hexFormat(RTOSLiteOS.parseAddr(muxAddrStr));
                    }
                } catch (e) {
                    // ignore
                }

                // Get owner task name
                let ownerName = '-';
                try {
                    const ownerAddr = mux['owner']?.val;
                    if (ownerAddr && RTOSLiteOS.parseAddr(ownerAddr) !== 0) {
                        const ownerNameExpr = `${muxExpr}.owner->taskName`;
                        const ownerNameVal = await this.getExprVal(ownerNameExpr, frameId);
                        ownerName = await this.getStringValue(ownerNameVal, ownerNameExpr, frameId);
                    }
                } catch (e) {
                    ownerName = '?';
                }

                const waiting = this.muxWaiters.get(muxAddrStr || '')?.join(', ') || '-';

                mutexes.push({
                    display: {
                        id: { text: muxID },
                        address: { text: addressHexString },
                        owner: { text: ownerName },
                        count: { text: muxCount },
                        waiting: { text: waiting },
                    },
                });
            } catch (e) {
                console.error(`RTOSLiteOS.getMutexInfo() failed for mux ${i}:`, e);
            }
        }

        this.mutexes = mutexes;
    }

    private async getQueueInfo(frameId: number): Promise<void> {
        const queues: RTOSCommon.RTOSDisplayInfo[] = [];
        const queueCount = await this.getObjectLimit(this.queueLimit, RTOSLiteOS.MAX_QUEUE_COUNT, frameId);
        const pendOffset = await this.getTaskPendListOffset(frameId);

        for (let i = 0; i < queueCount; i++) {
            const queueExpr = `g_allQueue[${i}]`;

            try {
                const queueObj = await this.getExprValChildrenObj(queueExpr, frameId);

                if (!queueObj || typeof queueObj !== 'object' || queueObj instanceof Error) {
                    continue;
                }

                const queue = queueObj as RTOSCommon.RTOSStrToValueMap;
                const queueState = parseInt(queue['queueState']?.val ?? '') || 0;

                if (queueState !== 1) {
                    // OS_QUEUE_UNUSED = 0, OS_QUEUE_INUSED = 1
                    continue;
                }

                const queueID = queue['queueID']?.val ?? '?';
                const queueName = await this.getStringValue(
                    queue['queueName']?.val,
                    `${queueExpr}.queueName`,
                    frameId,
                );
                const queueLen = queue['queueLen']?.val ?? '?';
                const queueSize = queue['queueSize']?.val ?? '?';

                // readWriteableCnt[0] = msg count, readWriteableCnt[1] = free count
                let msgCount = '?';
                let freeCount = '?';
                try {
                    msgCount = (await this.getExprVal(`${queueExpr}.readWriteableCnt[0]`, frameId)) ?? '?';
                    freeCount = (await this.getExprVal(`${queueExpr}.readWriteableCnt[1]`, frameId)) ?? '?';
                } catch (e) {
                    // ignore
                }

                // Traverse read/write waiter lists to get task names.
                let readWaiters = '-';
                let writeWaiters = '-';
                try {
                    if (pendOffset) {
                        // Read waiters: resolve task name from linked-list node
                        const head0Addr = await this.getExprVal(`&${queueExpr}.readWriteList[0]`, frameId);
                        const pstNext0 = await this.getExprVal(`${queueExpr}.readWriteList[0].pstNext`, frameId);
                        const head0Num = RTOSLiteOS.parseAddr(head0Addr);
                        const next0Num = RTOSLiteOS.parseAddr(pstNext0);
                        if (head0Num !== 0 && next0Num !== 0 && next0Num !== head0Num) {
                            if (this.isValidPtr(next0Num)) {
                                const pendListAddr0 = pstNext0?.match(/0x[0-9a-fA-F]+/)?.[0];
                                const nameExpr0 =
                                    `((LosTaskCB*)((char*)(${pendListAddr0}) - (unsigned long)(${pendOffset})))->taskName`;
                                const nameVal0 = await this.getExprVal(nameExpr0, frameId);
                                const name0 = await this.getStringValue(nameVal0, nameExpr0, frameId);
                                readWaiters = name0 !== '?' ? name0 : (pendListAddr0 || pstNext0 || '?');
                            } else {
                                readWaiters = this.formatPtrDisplay(pstNext0, pstNext0 || '?');
                            }
                        }

                        // Write waiters
                        const head1Addr = await this.getExprVal(`&${queueExpr}.readWriteList[1]`, frameId);
                        const pstNext1 = await this.getExprVal(`${queueExpr}.readWriteList[1].pstNext`, frameId);
                        const head1Num = RTOSLiteOS.parseAddr(head1Addr);
                        const next1Num = RTOSLiteOS.parseAddr(pstNext1);
                        if (head1Num !== 0 && next1Num !== 0 && next1Num !== head1Num) {
                            if (this.isValidPtr(next1Num)) {
                                const pendListAddr1 = pstNext1?.match(/0x[0-9a-fA-F]+/)?.[0];
                                const nameExpr1 =
                                    `((LosTaskCB*)((char*)(${pendListAddr1}) - (unsigned long)(${pendOffset})))->taskName`;
                                const nameVal1 = await this.getExprVal(nameExpr1, frameId);
                                const name1 = await this.getStringValue(nameVal1, nameExpr1, frameId);
                                writeWaiters = name1 !== '?' ? name1 : (pendListAddr1 || pstNext1 || '?');
                            } else {
                                writeWaiters = this.formatPtrDisplay(pstNext1, pstNext1 || '?');
                            }
                        }
                    }
                } catch (e) {
                    console.log('[RTOSLiteOS] queue', i, 'waiter traversal error:', e);
                }

                queues.push({
                    display: {
                        id: { text: queueID },
                        name: { text: queueName },
                        length: { text: queueLen },
                        size: { text: queueSize },
                        msg: { text: msgCount },
                        free: { text: freeCount },
                        rwait: { text: readWaiters },
                        wwait: { text: writeWaiters },
                    },
                });
            } catch (e) {
                console.error(`RTOSLiteOS.getQueueInfo() failed for queue ${i}:`, e);
            }
        }

        this.queues = queues;
    }

    private async getMemboxInfo(frameId: number): Promise<void> {
        const memboxes: RTOSCommon.RTOSDisplayInfo[] = [];

        try {
            // Traverse the g_memBoxHead linked list
            let poolAddrRaw = await this.getExprVal('g_memBoxHead', frameId);
            let iterations = 0;
            while (poolAddrRaw && iterations < 50) {
                iterations++;
                const addrNum = RTOSLiteOS.parseAddr(poolAddrRaw);
                console.log('[RTOSLiteOS] membox pool', iterations, 'addrNum:', addrNum);
                if (addrNum === 0) {
                    break;
                }
                const poolHex = RTOSCommon.hexFormat(addrNum);

                const blkSize = await this.getExprVal(`((LOS_MEMBOX_INFO*)${poolHex})->uwBlkSize`, frameId);
                const blkNum = await this.getExprVal(`((LOS_MEMBOX_INFO*)${poolHex})->uwBlkNum`, frameId);
                const blkCnt = await this.getExprVal(`((LOS_MEMBOX_INFO*)${poolHex})->uwBlkCnt`, frameId);

                const blkNumNum = parseInt(blkNum ?? '') || 0;
                const blkCntNum = parseInt(blkCnt ?? '') || 0;
                const freeNum = blkNumNum > blkCntNum ? blkNumNum - blkCntNum : 0;
                const usagePct = blkNumNum > 0 ? Math.round((blkCntNum / blkNumNum) * 100) : 0;

                memboxes.push({
                    display: {
                        address: { text: poolHex },
                        blkSize: { text: blkSize ?? '?' },
                        blkNum: { text: blkNum ?? '?' },
                        allocated: { text: blkCnt ?? '?' },
                        freeCnt: { text: freeNum.toString() },
                        usage: { text: `${usagePct}%`, value: usagePct },
                    },
                });

                // Follow nextMemBox to next pool
                const nextRaw = await this.getExprVal(
                    `((LOS_MEMBOX_INFO*)${poolHex})->nextMemBox`,
                    frameId,
                );
                poolAddrRaw = nextRaw;
            }
        } catch (e) {
            console.error('RTOSLiteOS.getMemboxInfo() failed:', e);
        }

        this.memboxes = memboxes;
    }

    private getStackInfo(task: RTOSCommon.RTOSStrToValueMap): RTOSCommon.RTOSStackInfo {
        const topOfStack = parseInt(task['topOfStack']?.val ?? '') || 0;
        const stackPointer = parseInt(task['stackPointer']?.val ?? '') || undefined;
        const stackSize = parseInt(task['stackSize']?.val ?? '') || undefined;

        let stackUsed: number | undefined = undefined;
        let stackEnd: number | undefined = undefined;
        if (topOfStack !== 0 && stackSize !== undefined) {
            stackEnd = topOfStack + stackSize;
            if (stackPointer !== undefined) {
                stackUsed = stackEnd - stackPointer;
            }
        }

        return { stackStart: topOfStack, stackEnd, stackUsed, stackSize };
    }

    private async getObjectLimit(
        limitVar: RTOSCommon.RTOSVarHelperMaybe,
        fallback: number,
        frameId: number
    ): Promise<number> {
        if (!limitVar) {
            return fallback;
        }

        try {
            const value = parseInt((await limitVar.getValue(frameId)) ?? '');
            if (Number.isFinite(value) && value > 0 && value <= fallback) {
                return value;
            }
        } catch (e) {
            // Use the legacy fixed limit when the debugger cannot evaluate the config expression.
        }
        return fallback;
    }

    private async getTaskPendListOffset(frameId: number): Promise<string | undefined> {
        if (this.taskPendListOffset !== undefined) {
            return this.taskPendListOffset;
        }

        try {
            this.taskPendListOffset = await this.getExprVal('(unsigned long)&((LosTaskCB*)0)->pendList', frameId);
        } catch (e) {
            this.taskPendListOffset = undefined;
        }
        return this.taskPendListOffset;
    }

    private taskState(status: number): TaskState {
        if (status & 0x0010) {
            return 'Running';
        }
        if (status & 0x0004) {
            return 'Ready';
        }
        if (status & 0x0100) {
            return 'Exit';
        }
        if (status & 0x0002) {
            return 'Suspend';
        }
        if (status & 0x0020) {
            return 'Delay';
        }
        if (status & 0x0008) {
            if (status & 0x0080) {
                return 'PendTime';
            }
            return 'Pend';
        }
        return 'Unknown';
    }

    private stringFromCharPointer(name: string | undefined): string {
        if (name === undefined) {
            return '?';
        }
        const pattern = /"([^"]*)"/;
        return pattern.exec(name)?.at(1) ?? '?';
    }

    private async getStringValue(
        value: string | undefined,
        expression: string | undefined,
        frameId: number
    ): Promise<string> {
        const parsed = this.stringFromCharPointer(value);
        if (parsed !== '?') {
            return parsed;
        }

        const valueAddr = RTOSLiteOS.parseAddr(value);
        if (this.isValidPtr(valueAddr)) {
            const memoryString = await this.readCString(valueAddr);
            if (memoryString !== '?') {
                return memoryString;
            }
        }

        if (!expression) {
            return parsed;
        }

        try {
            const exprValue = await this.getExprVal(expression, frameId);
            const exprParsed = this.stringFromCharPointer(exprValue);
            if (exprParsed !== '?') {
                return exprParsed;
            }

            const exprAddr = RTOSLiteOS.parseAddr(exprValue);
            if (this.isValidPtr(exprAddr)) {
                const memoryString = await this.readCString(exprAddr);
                if (memoryString !== '?') {
                    return memoryString;
                }
            }
        } catch (e) {
            // Try the address of the field below for char[] members.
        }

        try {
            const addrValue = await this.getExprVal(`&(${expression})`, frameId);
            const addr = RTOSLiteOS.parseAddr(addrValue);
            if (this.isValidPtr(addr)) {
                const memoryString = await this.readCString(addr);
                if (memoryString !== '?') {
                    return memoryString;
                }
            }
        } catch (e) {
            // Fall back to the original parsed value below.
        }

        return parsed;
    }

    private async readCString(address: number, maxLength = 64): Promise<string> {
        const cached = this.stringCache.get(address);
        if (cached !== undefined) {
            return cached;
        }

        try {
            const memory = await this.session.customRequest('readMemory', {
                memoryReference: RTOSCommon.hexFormat(address),
                count: maxLength,
            });
            if (memory?.data) {
                const bytes = Buffer.from(memory.data, 'base64');
                const zeroIndex = bytes.indexOf(0);
                const end = zeroIndex >= 0 ? zeroIndex : bytes.length;
                const text = bytes.subarray(0, end).toString('utf8').trim();
                if (text && this.isPrintableString(text)) {
                    this.stringCache.set(address, text);
                    return text;
                }
            }
        } catch (e) {
            // Some debug adapters do not support readMemory for all target regions.
        }

        return '?';
    }

    private isPrintableString(value: string): boolean {
        for (let i = 0; i < value.length; i++) {
            const code = value.charCodeAt(i);
            if (code < 0x20 || code > 0x7e) {
                return false;
            }
        }
        return true;
    }

    private static parseAddr(val: string | undefined): number {
        if (!val) {
            return 0;
        }
        const match = val.match(/0x[0-9a-fA-F]+/);
        return match ? parseInt(match[0]) : 0;
    }

    /** Returns true if the address looks like a valid RAM pointer (not a sentinel/corrupted value) */
    private isValidPtr(addr: number): boolean {
        return addr >= 0x10000000 && addr < 0x20000000;
    }

    /** Format a pointer value for display; wraps corrupted/debug-sentinel values in red */
    private formatPtrDisplay(addrVal: string | undefined, label: string): string {
        const num = RTOSLiteOS.parseAddr(addrVal);
        if (num === 0) {
            return '-';
        }
        if (this.isValidPtr(num)) {
            return label;
        }
        // Corrupted/sentinel address - show in red
        return `<span class="rtos-error">${addrVal}</span>`;
    }
}
