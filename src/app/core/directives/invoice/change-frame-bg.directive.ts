import { Directive, ElementRef, EventEmitter, HostListener, Inject, Input, Output, Renderer2 } from '@angular/core';
import { bgs, frames } from '../../../public/fake/invoice.data';
import { UtilService } from '../../services/util.service';
import { DOCUMENT } from '@angular/common';
import { IInvoiceCore } from '../../services/features/invoice/core/invoice-core.interface';
import { IInvoiceEditor } from '../../services/features/invoice/interfaces/invoice-editor.interface';
import { InvoiceEditorService } from '../../services/features/invoice-editor.service';
import { UtilManager } from '../../services/features/invoice/invoice-util.service';


declare var $: any;

@Directive({
  selector: '[appChangeFrameBg]',
})
export class ChangeFrameBgDirective {
  //0 là frame 1 là custom frame còn lại thì không
  invoiceCore!: IInvoiceCore;
  @Input() frameOptions: string = "-1";
  @Input() bgOptions: string = "-1";
  @Input() idItem!: string;
  @Output() frameBgSelected: EventEmitter<OutputEmit> = new EventEmitter<OutputEmit>();
  options = {
    frameClass: 'border_frame',
    bgClass: 'bgBox',
    contentClass: ''
  }

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    @Inject(InvoiceEditorService) invoiceApp: IInvoiceEditor,
    @Inject(DOCUMENT) private document: Document
  ) {

    this.invoiceCore = invoiceApp.initInvoice();

  }

  ngOnInit() {

  }

  @HostListener('click', ['$event']) onClick(event: MouseEvent): void {
    if (this.frameOptions == "0") {
      this.selectFrame(this.idItem);
    } else if (this.frameOptions == "1") {
      this.uploadCustomFrame();
    } else if (this.frameOptions == "2") {
      this.deleteFrame();
    }

    if (this.bgOptions == "1") {
      this.selectBg(this.idItem);
    } else if (this.bgOptions == "2") {
      this.uploadCustomBg();
    } else if (this.bgOptions == "3") {
      this.deleteBg();
    }

  }

  @HostListener('input', ['$event'])
  onInput(event: any): void {
    if (this.frameOptions == "3") {
      this.opacityFrame()
    }
    if (this.bgOptions == "4") {
      this.opacityBg()
    }
  }

  public selectBg(id?: any): void {
    const item = bgs.find(item => item.id === id);
    if (!item) {
      return;
    }

    this.changeFrameBase64(item.url, item.id, false);
  }



  public selectFrame(id?: any): void {
    const item = frames.find(item => item.id === id);
    if (!item) {
      return;
    }
    this.changeFrameBase64(item.url, item.id, true);
  }

  public uploadCustomBg(): void {
    const $fileInput = $('#uploadBg');

    if ($fileInput.length) {
      $fileInput.off('change');

      $fileInput.val('');

      $fileInput.on('change', (event: any) => this.onFileInputChange(event, 'customBg'));

      $fileInput.click();
    }
  }

  public uploadCustomFrame(): void {
    const $fileInput = $('#uploadFrame');

    if ($fileInput.length) {
      $fileInput.off('change');

      $fileInput.val('');

      $fileInput.on('change', (event: any) => this.onFileInputChange(event, 'customFrame'));

      $fileInput.click();
    }
  }

  // Method that is called when a file is selected
  private onFileInputChange(event: Event, custom: string): void {
    const target = event.target as HTMLInputElement;

    if (!(target instanceof HTMLInputElement)) {
      console.error("Target is not an input element");
      return;
    }

    const file = target.files?.[0];
    if (!file) {
      console.warn("No file selected.");
      return;
    }

    if (!UtilManager.validateImage(file)) {
      alert('Ảnh phải có định dạng PNG, JPG, JPEG và có size 5KB - 10MB!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64String = e.target?.result as string;
      if (!base64String) {
        console.error("Failed to read the file as base64.");
        return;
      }

      if (custom === 'customFrame') {
        this.changeFrameBase64(base64String, custom);
      } else if (custom === 'customBg') {
        this.changeFrameBase64(base64String, custom, false);
      }
    };

    reader.readAsDataURL(file);
  }



  public deleteFrame(): void {
    const fileInput = this.document.querySelector("#uploadFrame") as HTMLInputElement;

    this.invoiceCore.changeFrame('');
    const output: OutputEmit = {
      id: "-1",
      url: "-1"
    }
    fileInput.value = '';
    this.frameBgSelected.emit(output);
  }

  public deleteBg(): void {
    const fileInput = this.document.querySelector("#uploadBg") as HTMLInputElement;

    this.invoiceCore.changeBg('');
    const output: OutputEmit = {
      id: "-1",
      url: "-1"
    }
    fileInput.value = '';
    this.invoiceCore.destroyBg();
    this.frameBgSelected.emit(output);
  }

  opacityFrame(): void {
    const rangeSliderFrame = this.document.querySelector("#rangeSliderFrame");
    const rangeValueFrame = this.document.querySelector("#rangeValueFrame");
    if (!rangeSliderFrame || !rangeValueFrame) {
      return;
    }
    this.opacity(rangeSliderFrame, rangeValueFrame, (e: any) => this.invoiceCore.opacityFrame(e));
  }

  opacityBg(): void {
    const rangeSliderBg = this.document.querySelector("#rangeSlider");
    const rangeValueBg = this.document.querySelector("#rangeValue");
    if (!rangeSliderBg || !rangeValueBg) {
      return;
    }
    this.opacity(rangeSliderBg, rangeValueBg, (e: any) => this.invoiceCore.opacityBg(e))
  }


  private changeFrameBase64(data: any, id: any, isFrame: boolean = true) {
    UtilService.convertUrlToBase64(data)
      .then((base64String: any) => {
        if (isFrame) {
          this.invoiceCore.changeFrame(base64String);
        } else {
          this.invoiceCore.changeBg(base64String);
          this.invoiceCore.activeBg();
        }

        const output: OutputEmit = {
          id: id,
          url: base64String
        }
        this.frameBgSelected.emit(output);
      })
      .catch((error) => {
        console.error('Error: ' + error.message);
      });
  }

  private opacity(rangeSlider: any, rangeValue: any, callback: Function) {
    this.renderer.listen(rangeSlider, 'input', () => {
      const tempSliderValue = Number(rangeSlider.value);

      const max = rangeSlider.getAttribute('max');

      if (max && !isNaN(Number(max))) {
        const progress = (tempSliderValue / Number(max)) * 100;

        rangeValue.textContent = Math.round(progress) + '%';

        this.renderer.setStyle(
          rangeSlider,
          'background',
          `linear-gradient(to right, #007BFF ${progress}%, #ccc ${progress}%)`
        );

        const normalizedOpacity = tempSliderValue / Number(max);

        callback(normalizedOpacity);
      } else {
        console.warn('Invalid max value for the slider');
      }
    });
  }

}

interface OutputEmit {
  id: string;
  url: string;
}