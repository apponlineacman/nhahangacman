import { AfterViewInit, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { IInvoiceEditor } from '../../../../core/services/features/invoice/interfaces/invoice-editor.interface';
import { InvoiceEditorService } from '../../../../core/services/features/invoice-editor.service';
import { GroupItemStore } from '../../../../core/stores/group.store';
import { AmSelectComponent } from '@hello_nam/ui-sdk';
declare var $: any; // Declare jQuery globally

@Component({
  selector: 'app-tool-bar',
  imports: [
    DropdownModule,
    ButtonModule,
    CheckboxModule,
    FormsModule,
    AmSelectComponent
  ],
  templateUrl: './tool-bar.component.html',
  styleUrl: './tool-bar.component.css'
})
export class ToolBarComponent implements AfterViewInit, OnInit {
  isChecked: boolean = false;
  groupItems$!: Observable<any>; // Định nghĩa biến trước mà không gán giá trị
  selectedItem!: Set<any>;
  itemSeller: any = []
  itemBuyer: any = []
  prevFontFamily!: any;
  prevFontSize!: any;
  prevGroupItem!: string;


  placeholderGroup: string = 'Tách gộp';
  constructor(
    @Inject(InvoiceEditorService) private invoiceApp: IInvoiceEditor,
    private cdr: ChangeDetectorRef,
    private readonly groupItem: GroupItemStore) {
  }

  ngOnInit(): void {
    this.groupItems$ = this.groupItem.groupItems$;
    this.groupItems$.subscribe(data => {
      this.selectedItem = data.selectedHeader;
      this.itemSeller = data.itemSeller;
      this.itemBuyer = data.itemBuyer;
      this.isChecked = data.isCheckedLanguage
    });

  }

  fontsFamily: Array<FontClass> = [
    { id: 1, name: 'Times New Roman', value: 'Times New Roman' },
    { id: 2, name: 'Arial', value: 'Arial' },
    { id: 3, name: 'Garamond', value: 'Garamond' },
    { id: 4, name: 'Lucida Sans', value: 'Lucida Sans' },
    { id: 5, name: 'Calibri', value: 'Calibri' },
  ];
  fontSize = [
    { id: 1, name: '8', value: '8' },
    { id: 2, name: '9', value: '9' },
    { id: 3, name: '10', value: '10' },
    { id: 4, name: '11', value: '11' },
    { id: 5, name: '12', value: '12' },
    { id: 6, name: '13', value: '13' },
    { id: 7, name: '14', value: '14' },
    { id: 8, name: '15', value: '15' },
    { id: 9, name: '16', value: '16' },
    { id: 10, name: '18', value: '18' },
    { id: 11, name: '20', value: '20' },
    { id: 12, name: '22', value: '22' },
    { id: 13, name: '24', value: '24' },
    { id: 14, name: '26', value: '26' },
    { id: 15, name: '28', value: '28' },
    { id: 16, name: '36', value: '36' },
    // { id: 17, name: '48', value: '48' },
  ]
  widthDropdown = {
    width: '185px'
  }
  numbersOption = [
    { id: 1, name: '.', value: 'vn' },
    { id: 2, name: ',', value: 'en' },
  ]
  groupOptions = [
    { id: 1, name: 'Gộp', value: 'group' },
    { id: 2, name: 'Tách', value: 'ungroup' },
  ];

  defaultGroup = this.groupOptions[0]; // Giá trị mặc định là "Value 1"
  selectedGroup: any = this.defaultGroup; // Khởi tạo với giá trị mặc định
  ngAfterViewInit(): void {
    // this.isChecked = this.invoiceApp.isCheckLanguage();
    // console.log('aoz day', this.isChecked);
    this.groupItem.isCheckedLanguage$.subscribe(data => {

      this.isChecked = data

    });
  }

  onChange(event: any, tool: string) {
    // let value = (event != null) ? event.value : null;
    // if (event?.id != null) {
    //   value = event;
    // }
     let value = (event != null) ? event : null;
    if (event != null) {
      value = event;
    }

    if (tool == 'font-family') {
      this.prevFontFamily = value;
    } else if (tool == 'font-size') {
      this.prevFontSize = value;
    }
    
    this.invoiceApp.addStyle(value?.value, tool)
  }

  onChangeLanguage(event: any) {
    this.invoiceApp.changeLanguage(event.checked);
  }

  onChangFormatNumber(event: any) {
    // let value = event.value.value;
    let value = event;
    this.invoiceApp.formatCurrency(value?.value);
  }

  onChangeGroupItem(event: any) {

    function caculatePositionFirstIndex(firstIndex: any,
      remainingIndex: any,
      itemIndexMap: any,
      newData: any
    ): number {

      let beforeFirstIndex = (firstIndex != 0) ? firstIndex - 1 : firstIndex;

      //kiểm tra xem before and after có trùng 1 nhóm không nếu cả 3 trùng thì set index ứng với thằng thứ 2
      //và 3

      //nếu before mà là chính nó thì firstindex = 0
      if (beforeFirstIndex == firstIndex) {
        return 0;
      }

      //nếu before mà không trùng trong group thì oke trả ra index của befor nằm trong newData
      if (remainingIndex[beforeFirstIndex] != null) {
        // Tìm index thực tế của phần tử trước firstIndex trong newData
        let index1 = 0; // Giá trị mặc định nếu không tìm thấy

        for (let index = 0; index < newData.length; index++) {
          const firstItem: any = Object.values(newData[index])
            .flatMap(group => group)[0]; // Lấy phần tử đầu tiên của mỗi nhóm

          if (firstItem?.elementId === remainingIndex[beforeFirstIndex]) {
            index1 = index + 1; // Gán index phù hợp
            break; // Thoát vòng lặp ngay khi tìm thấy
          }
        }

        return index1;
      }


      let afterIndex = firstIndex + 1;
      //nếu before mà nằm trong group thì check after xem có nằm trong không
      // --> nếu không thì trả xa index after --> first index đứng trước after
      //--> nếu after có nằm trong thì check thằng index được chọn tiếp theo xem như nào
      if (remainingIndex[afterIndex] != null) {
        // Tìm index thực tế của phần tử trước firstIndex trong newData
        let index1 = 0; // Giá trị mặc định nếu không tìm thấy

        for (let index = 0; index < newData.length; index++) {
          const firstItem: any = Object.values(newData[index])
            .flatMap(group => group)[0]; // Lấy phần tử đầu tiên của mỗi nhóm

          if (firstItem?.elementId === remainingIndex[afterIndex]) {

            index1 = (index != 0) ? index : 0; // Gán index phù hợp
            break; // Thoát vòng lặp ngay khi tìm thấy
          }
        }


        return index1;
      }


      function findIndexInNewData(id: any, newData: any): number {
        for (let index = 0; index < newData.length; index++) {
          const firstItem: any = Object.values(newData[index])
            .flatMap(group => group)[0]; // Lấy phần tử đầu tiên của nhóm

          if (firstItem?.elementId === id) {
            return index;
          }
        }
        return -1; // Trả về -1 nếu không tìm thấy
      }

      for (const [key, value] of itemIndexMap) {
        let itemIndex = value.index;
        if (itemIndex !== firstIndex) {
          let beforeFirstIndex = itemIndex !== 0 ? itemIndex - 1 : itemIndex;

          if (beforeFirstIndex === itemIndex) {
            return 0;
          }

          if (remainingIndex[beforeFirstIndex] != null) {
            let index1 = findIndexInNewData(remainingIndex[beforeFirstIndex], newData);
            if (index1 !== -1) return index1 + 1;
          }

          let afterIndex = itemIndex + 1;
          if (remainingIndex[afterIndex] != null) {
            let index1 = findIndexInNewData(remainingIndex[afterIndex], newData);
            if (index1 !== -1) return index1;
          }
        }
      }

      //trả ra index mà first item trong selected phải đứng 
      return -2;
    }

    function generateGroupId(data: any) {
      let arrayGrouped: any = [];

      Object.values(data).forEach((items: any) => {
        arrayGrouped.push(items.map((e: any) => e.elementId).join('-'));
      })

      return arrayGrouped.join("+")

    }

    function groupItems(data: any[], selectedIds: Set<number>) {
      let groupedCounter = 1;
      let newData: any[] = [];
      let groupedItems: Map<string, any[]> = new Map();
      let arrayGrouped: string[] = [];
      let firstIndex: number | null = null;
      let remainingIndexId: any = {};

      // Bước 1: Tạo một Map để lưu vị trí của từng ID trong data
      let itemIndexMap = new Map<number, { index: number, items: any[] }>();
      // 1 2 3 4 -> none: 2 4 -> trước 2 là 1 sau 2 là 3
      data.forEach((item, index) => {
        if (item.none && item.none.length > 0) {
          let id = item.none[0].elementId;
          if (selectedIds.has(id)) {
            itemIndexMap.set(id, { index, items: item.none });
          } else {
            remainingIndexId[index] = id;
          }
        } else {
          const firstItem: any = Object.values(item)
            .flatMap(group => group)[0];
          remainingIndexId[index] = firstItem!.elementId
        }
      });

      // Bước 2: Duyệt qua selectedIds để giữ đúng thứ tự
      Array.from(selectedIds).forEach((id) => {
        if (itemIndexMap.has(id)) {
          let { index, items } = itemIndexMap.get(id)!;
          if (firstIndex === null) firstIndex = index;

          let groupKey = `grouped_${groupedCounter++}`;
          groupedItems.set(groupKey, items);
          arrayGrouped.push(items.map((e: any) => e.elementId).join('-'));
        }
      });

      // Bước 3: Lọc lại dữ liệu, chỉ giữ các phần tử không thuộc nhóm
      newData = data.filter((item) => {
        return !(item.none && item.none.length > 0 && selectedIds.has(item.none[0].elementId));
      });


      // Tạo chuỗi nhóm ID theo định dạng "1-2-3+4-5"
      const groupedString = arrayGrouped.length > 0 ? arrayGrouped.join('+') : null;

      let currentIndex: number = caculatePositionFirstIndex(firstIndex, remainingIndexId, itemIndexMap, newData);


      // Cập nhật groupedItems với thuộc tính grouped
      groupedItems.forEach((items, key) => {
        groupedItems.set(
          key,
          items.map((item) => ({
            ...item,
            grouped: groupedString
          }))
        );
      });


      // Chèn nhóm vào đúng vị trí đầu tiên trong danh sách
      if (firstIndex !== null && groupedItems.size > 0) {
        newData.splice(currentIndex, 0, Object.fromEntries(groupedItems));
      }

      return { newData, groupedString };
    }

    function unGroupItems(data: any[], selectedIds: Set<number>) {

      //logic là nhu này nè
      /**
       * ta phỉa tìm được object chứ các selectedIds đó
       * tìm được rồi -->next
       * có sắp xếp thì làm thế nào --> duyệt theo thứ tự selectedIds
       * biến group_1 key thành none và lấy data đó  xong rồi update group cho từng item trong đó
       * phần tử khác làm tương tự như thế nhé
       */
      const separateGroups = (inputData: any, selectedIds: Set<number>): any => {
        return Object.values(inputData).map((group: any) =>
        ({
          none: group.map((item: any) => ({ ...item, grouped: selectedIds.has(item.elementId) ? item.elementId : "" }))
        })
        )
          ;
      };

      type DataObject = Record<string, any[]>;

      const reorderGroups = (data: DataObject, selectedIds: Set<number>): any => {
        const selectedIdsArray = Array.from(selectedIds);

        // Tạo Map để lưu thứ tự xuất hiện trong selectedIds
        const orderMap = new Map<number, number>();
        selectedIdsArray.forEach((id, index) => orderMap.set(id, index));

        let groupEntries = Object.entries(data)
          .map(([key, items]) => ({
            key,
            items,
            priority: orderMap.get(items[0]?.elementId) ?? Infinity
          }))
          .sort((a: any, b: any) => a.priority - b.priority);

        return Object.fromEntries(groupEntries.map(({ key, items }) => [key, items]));
      };


      let { item, index } = findObjectWithSelectedId(data, selectedIds);

      let groupedDefaultId = generateGroupId(item);

      let reorderGroup = reorderGroups(item, selectedIds);

      let groupeReorderId = generateGroupId(reorderGroup);


      // **Tách nhóm và cập nhật `grouped`**
      let updatedObject = separateGroups(reorderGroup, selectedIds);

      // **Xóa object cũ khỏi `data`**
      let newDataSet = [...data];
      newDataSet.splice(index, 1);

      // **Chèn object mới vào đúng vị trí**
      newDataSet.splice(index, 0, ...updatedObject);

      return { newDataSet, groupeReorderId, groupedDefaultId };
      //ta sẽ phải tìm object chứa các selectedIds 

      //rồi ta sắp xếp theo thứ tự của selectedIds đầu vào

      //rồi ta thực hiện separateGroupes

      //ta sẽ có mảng data mới

      //thì ta xóa object đó ở data hiện tại

      //rồi ta append object được tách vào vị trí đó

      //xong rồi
    }

    const findObjectWithSelectedId = (data: any[], selectedIds: Set<number>): any | '' => {
      let index = 0;
      const targetIdCheck = [...selectedIds][0]; // Get the first value from Set

      for (const item of data) {
        if (!item.none) {
          for (const value of Object.values(item)) {
            if ((value as any)[0]?.elementId === targetIdCheck) {
              // index++;
              return { item, index }; // Return the matching object
            }
          }
        }
        index++;
      }

      return ''; // Return empty string if no match is found
    };

    function validateUngroupItems(data: any[], selectedIds: Set<number>) {


      const isValidSelection = (selectedObject: any, selectedIds: Set<number>): boolean => {
        const selectedIdSet = selectedIds;

        const count: any = Object.values(selectedObject)
          .flatMap(group => group)
          .reduce((count: any, obj: any) => count + (selectedIdSet.has(obj.elementId) ? 1 : 0), 0);

        return count === selectedIds.size;
      };


      let { item, index } = findObjectWithSelectedId(data, selectedIds);
      if (item == null || item == undefined) {
        return false;
      }
      let isValid = isValidSelection(item, selectedIds);
      if (!isValid) {
        alert("Các item không thuộc 1 nhóm")
        return false;
      }
      return true;
    }

    function validateGroup(data: any[], selectedIds: Set<number>) {
      let currentSize = selectedIds.size;
      let counter = 0;
      data.forEach((item: any) => {
        if (item.none) {
          if (selectedIds.has(item.none[0].elementId)) {
            counter++;
          }
        }
      });

      if (counter == currentSize) {
        return true;
      }
      else {
        return false;
      }
    }
    const backgroundActive = $(".background-active");
    let dataCustom = this.itemSeller;
    let isSeller = true;

    if (backgroundActive) {
      const id = backgroundActive.attr('id');
      if (id == 'sellerInvoivce') {
        dataCustom = this.itemSeller;
      } else if (id == 'buyerInvoice') {
        dataCustom = this.itemBuyer;
        isSeller = false;
      }

    }
    // this.groupItems$.subscribe(data => {
    
    if (this.selectedItem?.size > 0 && this.selectedItem?.size < 4) {
      let value = (event.value == "group" || event.value == "ungroup") ? event.value : event?.value?.value;

      if (value == "group") {
        //kiểm tra xem chúng có đang nằm trong group hay riêng

        //validate
        //vào mang data tim key none roi check xem bang voi item can gộp nếu băng thì oke
        //không thì lỗi
        if (!validateGroup(dataCustom, this.selectedItem)) {
          // alert("Các Item đã nằm trong 1 nhóm")
          return;
        }

        //thực hiện group
        const { newData, groupedString } = groupItems(dataCustom, this.selectedItem);

        if (isSeller) {
          this.groupItem.setItemSeller(newData);
        } else {
          this.groupItem.setItemBuyer(newData);
        }
        //thực hiện change view 
        this.invoiceApp.groupItem(this.selectedItem, "group", "", groupedString!)
        // this.selectedGroup = this.defaultGroup;
        //thực hiện save to localstorage
        this.prevGroupItem = "group";
      }
      else if (value == "ungroup") {

        //validate kiểm tra xem chúng có cùng 1 group nào không để mà ungroup?
        const isValid = validateUngroupItems(dataCustom, this.selectedItem);
        if (!isValid) {
          // this.selectedGrouped = null;
          this.selectedGroup = this.defaultGroup;
          return;
        }
        //thực hiện ungroup
        const { newDataSet, groupeReorderId, groupedDefaultId } = unGroupItems(dataCustom, this.selectedItem);

        if (isSeller) {
          this.groupItem.setItemSeller(newDataSet);
        } else {
          this.groupItem.setItemBuyer(newDataSet);
        }
        //thực hiện change view
        this.invoiceApp.groupItem(this.selectedItem, "ungroup", groupeReorderId, groupedDefaultId)
        //thực hiện save to localstorage
        this.prevGroupItem = "ungroup";

      }
      //thực hiện change data
    } else {
      // alert('Nhỏ nhất 2 item tối đa 3 item');

      return;
    }

  }

  handleClick(type: string) {
    if (type == 'font-family') {
      this.onChange(this.prevFontFamily, 'font-family');
    } else if (type == 'font-size') {
      this.onChange(this.prevFontSize, 'font-size');
    } else if (type == "groupItem") {
      this.onChangeGroupItem(this.prevGroupItem);
    }
  }
}

interface FontClass {
  id: number,
  name: string,
  value: string
}