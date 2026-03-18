import { ComponentStore } from '@ngrx/component-store';

import { catchError, debounceTime, distinctUntilChanged, filter, finalize, map, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { EMPTY, interval, Observable } from 'rxjs';
import { ReportAllRequest } from '../models/request/sale/report/report-request-all';
import { ReportService } from '../services/api/report.service';
import { ReportDocument } from '../models/request/sale/report/create-clientId-request';
import { openPdf } from '@shared/utils/utils';


export interface ReportState {
    getReportLoading: boolean;
    clientId: string;
    instanceId: string;
    baseDocumentId: string;
    html: string | undefined;
    pageStyle: string | undefined;
    pageNumber: string | undefined;
    totalRecord: number;

    reportType: string;
    isDownload: boolean;
}

@Injectable({ providedIn: 'root' })
export class ReportStore extends ComponentStore<ReportState> {
    constructor(
        private reportService: ReportService,
        private router: Router
    ) {
        super(<ReportState>{
            getReportLoading: false,
            html: "",
            totalRecord: 0,
            reportType: 'DTBH'
        });
    }

    readonly getReportLoading$ = this.select((state) => state.getReportLoading);
    readonly getHtml$ = this.select((state) => state.html);
    readonly getPageStyle$ = this.select((state) => state.pageStyle);
    readonly getPageNumber$ = this.select((state) => state.pageNumber);
    readonly getClientId$ = this.select((state) => state.clientId);
    readonly getInstanceId$ = this.select((state) => state.instanceId);
    readonly getBaseDocumentId$ = this.select((state) => state.baseDocumentId);
    readonly getTotalPages$ = this.select((state) => state.totalRecord);
    readonly getReportType$ = this.select((state) => state.reportType);
    readonly getIsDownload$ = this.select((state) => state.isDownload);




    readonly dataReportVm$ = this.select(
        this.getReportLoading$, this.getHtml$, this.getPageStyle$, this.getPageNumber$, this.getClientId$, this.getInstanceId$, this.getTotalPages$, this.getBaseDocumentId$, this.getReportType$, this.getIsDownload$, (getReportLoading, getHtml, getPageStyle, getPageNumber, getClientId, getInstanceId, getTotalPage, getBaseDocumentId, getReportType, getIsDownload) => ({
            getReportLoading,
            getHtml,
            getPageStyle,
            getPageNumber,
            getClientId,
            getInstanceId,
            getTotalPage,
            getBaseDocumentId,
            getReportType,
            getIsDownload
        })
    );
    readonly getHtmlPage = this.effect((trigger$: Observable<ReportAllRequest>) =>
        trigger$.pipe(
            // Tùy chọn: delay nhỏ + tránh gọi khi payload giống hệt
            debounceTime(200),
            // So sánh bằng string để distinct object (nếu ReportAllRequest có nhiều trường phức tạp,
            // bạn có thể thay bằng comparator phù hợp)
            map(req => JSON.stringify(req)),
            distinctUntilChanged(),
            map(str => JSON.parse(str) as ReportAllRequest),

            tap(() => this.patchState({ getReportLoading: true, html: "" })),

            // switchMap -> hủy toàn bộ chuỗi API trước nếu có trigger mới
            switchMap((req) =>
                this.reportService.createClientId(req.clientIdRequest).pipe(
                    // tap((resA) => console.log('✅ A (ClientId):', resA)),

                    // countDataReport (giữ lại resA)
                    switchMap((resA) =>
                        this.reportService.countDataReport(req.countReport).pipe(
                            // tap((resB) => console.log('✅ B (Count):', resB)),
                            map(() => resA)
                        )
                    ),

                    // getParameter (giữ lại resA)
                    switchMap((resA) =>
                        this.reportService.getParameter(resA.Data.ClientId, req.parameterRequest).pipe(
                            // tap((resC) => console.log('✅ C (Parameter):', resC)),
                            map(() => resA)
                        )
                    ),

                    // createInstance -> trả về { resA, resD }
                    switchMap((resA) =>
                        this.reportService.createInstance(resA.Data.ClientId, req.instanceRequest).pipe(
                            // tap((resD) => console.log('✅ D (Instance):', resD)),
                            map((resD) => ({ resA, resD }))
                        )
                    ),

                    // createDocument -> trả về { resA, resD, resE }
                    switchMap(({ resA, resD }) =>
                        this.reportService.createDocument(resA.Data.ClientId, resD.Data.InstanceId, req.documentRequest).pipe(
                            // tap((resE) => console.log('✅ E (Document):', resE)),
                            map((resE) => ({ resA, resD, resE }))
                        )
                    ),

                    // getHtmlReport -> cập nhật state
                    switchMap(({ resA, resD, resE }) =>
                        this.reportService.getHtmlReport(resA.Data.ClientId, resD.Data.InstanceId, resE.Data.DocumentId, req.page).pipe(
                            tap((resF) => {
                                // console.log('✅ F (HTML PAGE):', resF);
                                const pageSize = 10;
                                this.patchState({
                                    html: resF.Data.PageContent,
                                    pageStyle: resF.Data.PageStyles,
                                    pageNumber: resF.Data.PageNumber,
                                    instanceId: resD.Data.InstanceId,
                                    clientId: resA.Data.ClientId,
                                    baseDocumentId: resE.Data.DocumentId,
                                    totalRecord: Math.ceil(resD.Data.TotalRecord / pageSize)
                                });
                            }),
                            map(() => null) // kết quả không cần trả ra
                        )
                    ),

                    // Nếu error ở bất kỳ bước nào -> log + chuyển về trạng thái an toàn, huỷ chuỗi
                    catchError((error) => {
                        console.error('❌ Error in API chain:', error);
                        // Nên show toast/notification nếu cần
                        this.patchState({ getReportLoading: false });
                        return EMPTY;
                    }),

                    // finalize sẽ chạy khi chuỗi complete / error / hoặc bị switchMap huỷ -> đảm bảo loading tắt
                    finalize(() => {
                        this.patchState({ getReportLoading: false });
                    })
                )
            )
        )
    );

    // readonly getHtmlPage = this.effect((trigger$: Observable<ReportAllRequest>) =>
    //     trigger$.pipe(
    //         tap(() => this.patchState({ getReportLoading: true })),
    //         concatMap((req) =>
    //             this.reportService.createClientId(req.clientIdRequest).pipe(
    //                 tap((resA) => console.log('✅ A (ClientId):', resA)),
    //                 concatMap((resA) =>
    //                     this.reportService.countDataReport(req.countReport).pipe(
    //                         tap((resB) => console.log('✅ B (Count):', resB)),
    //                         map(() => resA) // Giữ lại resA
    //                     )
    //                 ),
    //                 concatMap((resA) =>
    //                     this.reportService.getParameter(resA.Data.ClientId, req.parameterRequest).pipe(
    //                         tap((resC) => console.log('✅ C (Parameter):', resC)),
    //                         map(() => resA) // Giữ lại resA
    //                     )
    //                 ),
    //                 concatMap((resA) =>
    //                     this.reportService.createInstance(resA.Data.ClientId, req.instanceRequest).pipe(
    //                         tap((resD) => { console.log('✅ D (Instance):', resD) }),
    //                         map((resD) => ({ resA, resD }))
    //                     )
    //                 ),
    //                 concatMap(({ resA, resD }) =>
    //                     this.reportService.createDocument(resA.Data.ClientId, resD.Data.InstanceId, req.documentRequest).pipe(
    //                         tap((resE) => console.log('✅ E (Document):', resE)),
    //                         map((resE) => ({ resA, resD, resE }))
    //                     )
    //                 ),
    //                 concatMap(({ resA, resD, resE }) =>
    //                     this.reportService.getHtmlReport(resA.Data.ClientId, resD.Data.InstanceId, resE.Data.DocumentId, req.page).pipe(
    //                         tap((resF) => {
    //                             console.log("✅ F (HTML PAGE):", resF);
    //                             var pageSize  = 10;
    //                             this.patchState({
    //                                 html: resF.Data.PageContent,
    //                                 pageStyle: resF.Data.PageStyles,
    //                                 pageNumber: resF.Data.PageNumber,
    //                                 getReportLoading: false,
    //                                 instanceId: resD.Data.InstanceId,
    //                                 clientId: resA.Data.ClientId,
    //                                 baseDocumentId: resE.Data.DocumentId,
    //                                 totalRecord: Math.ceil(resD.Data.TotalRecord / pageSize)
    //                             });
    //                         })
    //                     )
    //                 ),
    //                 catchError((error) => {
    //                     console.error('❌ Error in API chain:', error);
    //                     this.patchState({ getReportLoading: false });
    //                     return ""; // Kết thúc stream an toàn
    //                 })
    //             )
    //         )
    //     )
    // );

    // readonly getHtmlPageOpenDocument = this.effect((trigger$: Observable<ReportAllRequest>) =>
    //     trigger$.pipe(
    //         tap(() => this.patchState({ getReportLoading: true })),
    //         withLatestFrom(this.getClientId$),

    //         // 1. Gọi API tạo instance
    //         concatMap(([req, clientId]) =>
    //             this.reportService.createInstance(clientId, req.instanceRequest).pipe(
    //                 tap((resA) => console.log('✅ A (Instance):', resA)),

    //                 map((resA) => ({ req, clientId, resA }))
    //             )
    //         ),

    //         // 3. Gọi API tạo document
    //         concatMap(({ req, clientId, resA }) =>
    //             this.reportService.createDocument(clientId, resA.Data.InstanceId, req.documentRequest).pipe(
    //                 tap((resE) => console.log('✅ E (Document):', resE)),

    //                 // 4. Map giữ lại cả 3
    //                 map((resE) => ({ req, resA, clientId, resE }))
    //             )
    //         ),

    //         // 5. Gọi API lấy HTML report
    //         concatMap(({ req, resA, clientId, resE }) =>
    //             this.reportService.getHtmlReport(clientId, resA.Data.InstanceId, resE.Data.DocumentId, req.page).pipe(
    //                 tap((resF) => {
    //                     console.log('✅ F (HTML PAGE):', resF);
    //                     this.patchState({
    //                         html: resF.Data.PageContent,
    //                         pageStyle: resF.Data.PageStyles,
    //                         pageNumber: resF.Data.PageNumber,
    //                         getReportLoading: false,
    //                         baseDocumentId: resE.Data.DocumentId,
    //                     });
    //                 })
    //             )
    //         ),

    //         // 6. Xử lý lỗi
    //         catchError((error) => {
    //             console.error('❌ Error in getHtmlPageOpenDocument:', error);
    //             this.patchState({ getReportLoading: false });
    //             return ""; // kết thúc stream an toàn, không return ""
    //         })
    //     )
    // );

    readonly getHtmlPageOpenDocument = this.effect((trigger$: Observable<ReportAllRequest>) =>
        trigger$.pipe(
            // Khi bắt đầu gọi effect
            tap(() => this.patchState({ getReportLoading: true })),

            // Lấy clientId mới nhất từ state
            withLatestFrom(this.getClientId$),

            // 🧠 Dùng switchMap => hủy request cũ nếu user trigger mới
            switchMap(([req, clientId]) =>
                this.reportService.createInstance(clientId, req.instanceRequest).pipe(
                    tap((resA) => console.log('✅ A (Instance):', resA)),

                    // Gọi API tạo document
                    switchMap((resA) =>
                        this.reportService.createDocument(clientId, resA.Data.InstanceId, req.documentRequest).pipe(
                            tap((resE) => console.log('✅ E (Document):', resE)),

                            // Gọi API lấy HTML report
                            switchMap((resE) =>
                                this.reportService.getHtmlReport(clientId, resA.Data.InstanceId, resE.Data.DocumentId, req.page).pipe(
                                    tap((resF) => {
                                        console.log('✅ F (HTML PAGE):', resF);
                                        this.patchState({
                                            html: resF.Data.PageContent,
                                            pageStyle: resF.Data.PageStyles,
                                            pageNumber: resF.Data.PageNumber,
                                            baseDocumentId: resE.Data.DocumentId,
                                        });
                                    })
                                )
                            )
                        )
                    ),

                    // ❌ Bắt lỗi tại bất kỳ bước nào
                    catchError((error) => {
                        console.error('❌ Error in getHtmlPageOpenDocument:', error);
                        this.patchState({ getReportLoading: false });
                        return EMPTY; // Kết thúc stream an toàn
                    }),

                    // ✅ Dù thành công hay lỗi, luôn tắt loading
                    finalize(() => {
                        this.patchState({ getReportLoading: false });
                    })
                )
            )
        )
    );

    readonly printPdf = this.effect((trigger$: Observable<ReportDocument>) =>
        trigger$.pipe(
            tap(() => this.patchState({ getReportLoading: true })),

            // Lấy state hiện tại
            withLatestFrom(this.getClientId$, this.getInstanceId$, this.getIsDownload$),

            // 🧠 Dùng switchMap để hủy chuỗi cũ khi user click lại
            switchMap(([req, clientId, instanceId, isDownload]) =>
                this.reportService.createDocument(clientId, instanceId, req).pipe(
                    // tap((resE) => console.log('✅ E (Document):', resE)),

                    // Khi document được tạo, bắt đầu poll
                    switchMap((resE) => {
                        const documentId = resE.Data.DocumentId;

                        return interval(2000).pipe(
                            // Mỗi lần poll gọi checkInfo
                            switchMap(() =>
                                this.reportService.checkInforDocument(clientId, instanceId, documentId)
                            ),
                            // tap((info) => console.log('ℹ️ Document info:', info)),
                            filter((info) => info.Data.DocumentReady === true),
                            take(1),
                            map(() => ({ req, instanceId, clientId, documentId, isDownload }))


                        );
                    }),

                    switchMap(({ req, instanceId, clientId, documentId, isDownload }) =>
                        this.reportService.printPdf(clientId, instanceId, documentId, 1).pipe(
                            tap((resF) => {
                                if (isDownload) {
                                    const link = document.createElement('a');
                                    link.href = "data:application/pdf;base64," + resF.Data;
                                    const now = new Date();

                                    const day = String(now.getDate()).padStart(2, '0');
                                    const month = String(now.getMonth() + 1).padStart(2, '0');
                                    const year = now.getFullYear();

                                    link.download = `baocao_${day}-${month}-${year}.pdf`;

                                    link.click();
                                } else {
                                    openPdf(resF.Data);

                                }
                                this.patchState({ isDownload: false })
                            })
                        )
                    ),

                    catchError((error) => {
                        this.patchState({ getReportLoading: false });
                        return EMPTY;
                    }),

                    finalize(() => {
                        this.patchState({ getReportLoading: false });
                    })
                )
            )
        )
    );

    readonly setFieldStore = this.updater((state: any, { key, data }: { key: string, data: any }) => {
        return { ...state, [key]: data };
    });
}
