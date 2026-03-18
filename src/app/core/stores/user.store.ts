import { ComponentStore } from '@ngrx/component-store';

import { filter, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tapResponse } from '@ngrx/operators';

import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { PaginatedResult } from '../models/page-response';
import { UserService } from '../services/api/user.service';
import { UserResponse } from '../models/response/user-profile-response';
import { DeleteUserReq, SearchUserRequest, UpdateUserReq } from '../models/request/user/user-search-request';
import { LoadingService } from '../services/loading.service';
import { has } from 'lodash';


export interface UserState {
    getUserLoading: boolean;
    totalUser: number;
    currentUser: any;
    currentUserId: any;
    userList: UserResponse[];
    userListSelect: UserResponse[];
    userId: string;
    isGetAllData: any;
}

// export type DeleteOrderEffectParams = {
//     orderIds: number[],
//     onSuccess?: () => void,
//     onError?: (err: any) => void
// };
@Injectable({ providedIn: 'root' })
export class UserStore extends ComponentStore<UserState> {
    constructor(
        private userService: UserService,
        private router: Router,
        @Inject(LoadingService) private loadingService: LoadingService,
    ) {
        super(<UserState>{
            getUserLoading: false,
            totalUser: 0,
            currentUser: null,
            currentUserId: "",
            userList: [],
            userListSelect: [],
            userId: "",
            isGetAllData: false
        });
    }

    readonly userList$ = this.select((state) => state.userList);
    readonly totalUser$ = this.select((state) => state.totalUser);
    readonly getUserLoading$ = this.select((state) => state.getUserLoading);
    readonly getCurrentUser$ = this.select((state) => state.currentUser);
    readonly getUserListSelect$ = this.select((state) => state.userListSelect);

    readonly setCurrentUser = this.updater((state, item: any) => {
        return { ...state, currentUser: item };
    });

    readonly dataUserVm$ = this.select(
        this.userList$, this.totalUser$, this.getUserLoading$,
        this.getCurrentUser$,
        this.getUserListSelect$,
        (userList, totalUser, getUserLoading, currentUser, userListSelect) => ({
            userList,
            totalUser,
            getUserLoading,
            currentUser,
            userListSelect
        })
    );


    readonly getUserListMobile = this.effect(
        (param$: Observable<SearchUserRequest>) =>
            param$.pipe(
                tap(() => {
                    this.patchState({ getUserLoading: true })
                }),
                withLatestFrom(
                    this.select(state => ({
                        isGetAllData: state.isGetAllData,
                        userListSelect: state.userListSelect,
                    }))
                ),
                filter(([param, state]) => {
                    // Chỉ chạy tiếp nếu chưa lấy hết dữ liệu

                    return !state.isGetAllData;
                }),
                switchMap(([param, state]) =>
                    this.userService.searchUser(param).pipe(
                        tapResponse(
                            (response: ApiResponse<PaginatedResult<UserResponse>>) => {
                                const totalPages = Math.ceil(
                                    response.Data.TotalRecords / response.Data.PageSize
                                );
                                const hasMore =
                                    totalPages === param.PageNumber ||
                                        param.PageNumber > totalPages
                                        ? false
                                        : true;

                                this.patchState({
                                    userListSelect: [
                                        ...(state.userListSelect || []),
                                        ...response.Data.Data,
                                    ],
                                    getUserLoading: false,
                                    isGetAllData: !hasMore,
                                    totalUser: response.Data.TotalRecords,
                                });
                            },
                            error => {
                                this.patchState({ getUserLoading: false });
                            }
                        )
                    )
                )
            )
    );


    readonly getUserList = this.effect((param$: Observable<SearchUserRequest>) => param$.pipe(
        tap(() => this.patchState({ getUserLoading: true })),
        switchMap((param) => this.userService.searchUser(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<UserResponse>>) => {
                //toi muon kiểm tra xem nếu item có cấp là 2 thì vào kiểm tra mã xem có mã thuộc về cái nào vs id mã == 1_02
                // const data = this.sortUserData(response.Data.Data || []);

                this.patchState({
                    userListSelect: response.Data.Data || [],
                    getUserLoading: false,
                    totalUser: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ getUserLoading: false });
            })
        ))
    ));

    sortUserData(data: any): any {
        const result: any = [];

        if (data?.length <= 0) {
            return result;
        }
        //duyệt mảng tìm data kiểm tra nếu là cấp 1 thì push vào mảng luôn

        //nếu là cấp khác 1 thì xóa cái _01 ở cuối đi rồi lấy giá trị đó quay vào mảng result tìm idx của cái bản ghi có cap = cap -1 và mã = mã vừa lấy
        //nếu ok thì push vào mảng result vị trí idx đó luôn nha
        data.forEach((item: any) => {
            item.Fullname = item.FULLNAME + ' - ' + item.USERNAME
            if (item.CAP == "1") {
                result.push(item);
            } else {
                const newMa = item?.ID_MA.substring(0, item?.ID_MA.lastIndexOf('_'));
                const idx = result.findIndex((x: any) => x.CAP == (parseInt(item.CAP) - 1) + "" && x.ID_MA == newMa);

                if (idx != -1) {
                    result.splice(idx + 1, 0, item);
                } else {
                    result.push(item);
                }
            }
        });
        return result;
    }

    readonly getUserListModule = this.effect((param$: Observable<SearchUserRequest>) => param$.pipe(
        tap(() => this.patchState({ getUserLoading: true })),
        switchMap((param) => this.userService.searchUser(param).pipe(
            tapResponse((response: ApiResponse<PaginatedResult<UserResponse>>) => {
                //toi muon kiểm tra xem nếu item có cấp là 2 thì vào kiểm tra mã xem có mã thuộc về cái nào vs id mã == 1_02
                const data = this.orderData(response.Data.Data || []);
                this.patchState({
                    userList: data || [],
                    getUserLoading: false,
                    totalUser: response.Data.TotalRecords,
                });

            }, error => {
                this.patchState({ getUserLoading: false });
            })
        ))
    ));

    orderData(data: any[]) {
        const result: any[] = [];
        let counter = -1;

        function generateKey(index: number, cap: number) {
            return `node-${index}-${cap}`;
        }

        // Hàm đệ quy để tìm node cha và append con vào
        function findTheChild(currentObject: any, idMa: string, child: any): boolean {
            for (let i = 0; i < currentObject.children.length; i++) {
                const element = currentObject.children[i];

                if (element.data.ID_MA === idMa) {
                    element.children.push(child);
                    return true; // đã thêm thành công
                } else {
                    // tiếp tục tìm sâu hơn
                    if (findTheChild(element, idMa, child)) {
                        return true;
                    }
                }
            }
            return false; // không tìm thấy
        }

        for (let i = 0; i < data.length; i++) {
            const item = data[i];

            if (parseInt(item.CAP) === 1) {
                // Node cấp 1
                counter++;
                const object = {
                    key: generateKey(counter, parseInt(item.CAP)),
                    data: item,
                    children: []
                };
                result.push(object);
            } else {
                // Node con
                const parentId = item.ID_MA.substring(0, item.ID_MA.lastIndexOf("_"));
                const newChild = {
                    key: generateKey(counter, parseInt(item.CAP)),
                    data: item,
                    children: []
                };

                // Bắt đầu tìm trong cây và gắn vào
                const currentRoot = result[result.length - 1];
                if (currentRoot.data.ID_MA === parentId) {
                    currentRoot.children.push(newChild);
                } else {
                    findTheChild(currentRoot, parentId, newChild);
                }
            }
        }

        return result;
    }

    readonly createUser = this.effect((param$: Observable<any>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.userService.createUser(param.req).pipe(
            tapResponse((response: ApiResponse<string>) => {
                const msg: any[] = [{ severity: 'success', detail: 'Thêm mới thành công' }];
                if (response.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    // this.patchState({ categoryId: response.Data });
                    this.loadingService.hide()
                }
            }, (error: any) => {
                const msg: any[] = [{ severity: 'error', detail: error?.error.Message }];
                param.onSuccess?.(msg);
                this.loadingService.hide()
                // console.log(error);
            })
        ))
    ));

    readonly getDetailUser = this.effect((param$: Observable<string>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.userService.getUser(param).pipe(
            tapResponse((response: ApiResponse<any>) => {
                if (response.StatusCode == 200) {
                    this.patchState({ currentUser: response.Data });
                    this.loadingService.hide()

                }
            }, error => {
                // console.log(error);
                this.loadingService.hide()

            })
        ))
    ));

    readonly updateUser = this.effect((param$: Observable<UpdateUserReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap((param) => this.userService.update(param.req).pipe(
            tapResponse((response: ApiResponse<any>) => {
                const msg: any[] = [{ severity: 'success', detail: 'Cập nhật thành công' }];

                if (response.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    this.patchState({ currentUserId: response.Data?.U_ID });
                    this.loadingService.hide()
                }
            }, (error: any) => {

                const msg: any[] = [{ severity: 'error', detail: error?.error.Message }];
                param.onSuccess?.(msg);
                this.loadingService.hide()
                // console.log(error);
            })
        ))
    ));

    readonly delete = this.effect((param$: Observable<DeleteUserReq>) => param$.pipe(
        tap(() => {
            this.loadingService.show()
        }),
        switchMap(({ userIds, onSuccess, onError }) => this.userService.delete(userIds).pipe(
            tapResponse((response) => {
                const msg: any[] = [{ severity: 'success', detail: 'Xóa thành công' }];

                if (response.StatusCode == 200) {
                    onSuccess?.();
                    this.loadingService.hide()

                }
            }, error => {
                const msg: any[] = [{ severity: 'error', detail: 'Xóa không thành công' }];
                // console.log(error);
                onError?.(msg);
                this.loadingService.hide()

            })
        ))
    ));
    readonly setFieldStore = this.updater((state: any, { key, data }: { key: string, data: any }) => {
        return { ...state, [key]: data };
    });

    //   this.files = [
    //   {
    //     key: 'node-0',
    //     data: { FULLNAME: 'Admin', USERNAME: 'admin1', EMAIL: 'nam@gmail.com', QUYEN: 'ADMIN' },
    //     children: [
    //       {
    //         key: 'node-0-0',
    //         data: { FULLNAME: 'Manager 1', USERNAME: 'manager1', EMAIL: 'manager@gmail.com', QUYEN: 'MANAGER' },
    //         children: [
    //           {
    //             key: 'node-0-0-0',
    //             data: { FULLNAME: 'Con manager 1', USERNAME: 'child-manager-1', EMAIL: 'manager1@gmail.com', QUYEN: 'MANAGER1' }
    //           }
    //         ]
    //       },
    //       {
    //         key: 'node-0-1',
    //         data: { FULLNAME: 'Manager 2', USERNAME: 'manager2', EMAIL: 'manager2@gmail.com', QUYEN: 'MANAGER' }
    //       }
    //     ]
    //   },
    //   {
    //     key: 'node-1',
    //     data: { FULLNAME: 'Admin 1', USERNAME: 'admin2', EMAIL: 'nam@gmail.com', QUYEN: 'ADMIN' },
    //     children: [
    //       {
    //         key: 'node-1-0',
    //         data: { FULLNAME: 'Manager 1', USERNAME: 'manager1-1', EMAIL: 'manager@gmail.com', QUYEN: 'MANAGER' },
    //         children: [
    //           {
    //             key: 'node-1-0-0',
    //             data: { FULLNAME: 'Con manager 1', USERNAME: 'child-manager-1-1', EMAIL: 'manager1@gmail.com', QUYEN: 'MANAGER1' },
    //             children: [
    //               {
    //                 key: 'node-1-0-0-0',
    //                 data: { FULLNAME: 'Con manager 1-1', USERNAME: 'child-manager-1-1-1', EMAIL: 'manager1@gmail.com', QUYEN: 'MANAGER1' }
    //               }
    //             ]
    //           }
    //         ]
    //       },
    //       {
    //         key: 'node-1-1',
    //         data: { FULLNAME: 'Manager 2', USERNAME: 'manager2-1', EMAIL: 'manager2@gmail.com', QUYEN: 'MANAGER' }
    //       }
    //     ]
    //   }
    // ];
}
