import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-custom-calendar',
  templateUrl: './custom-calendar.component.html',
  styleUrls: ['./custom-calendar.component.scss'],
  imports: [IonicModule, CommonModule, FormsModule, ReactiveFormsModule],
})
export class CustomCalendarComponent  implements OnInit,OnChanges {
   // inputs for rules
  @Input() disabledDates: (string | Date)[] = [];
  @Input() enabledDates?: (string | Date)[];
  @Input() minDate?: string | Date;
  @Input() maxDate?: string | Date;
  @Input() disableWeekends = false;
  @Input() showTodayCircle =false;

  // Parent can pass a selected date (string or Date)
  @Input() selected_Date?: string | Date;

  // Emits when user selects a date (via UI)
  @Output() dateSelected = new EventEmitter<Date>();

  // internal state
  today = new Date();
  viewDate = new Date(this.today.getFullYear(), this.today.getMonth(), 1);
  weeks: (number | null)[][] = [];
  selected?: Date;

  readonly WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  readonly MONTHS = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];

  private disabledSet = new Set<string>();
  private enabledSet = new Set<string>();
  private min?: Date;
  private max?: Date;

  // When true we suppress emitting because the selection was set programmatically
  private suppressEmit = false;

  ngOnInit(): void {
   // Use provided selected date or today as default
   if(this.selected_Date){
  const baseDate = this.selected_Date ? new Date(this.selected_Date) : new Date();
  this.selected = this.truncate(baseDate);
  this.viewDate = new Date(this.selected); // show selected month
   }

  this.buildGrid();
  }

  ngOnChanges(changes: SimpleChanges) {
    // if core inputs change, re-normalize
    if (changes['disabledDates'] || changes['enabledDates'] || changes['minDate'] || changes['maxDate'] || changes['disableWeekends']) {
      this.normalizeInputs();
      this.buildGrid();

      // if current selected became invalid after changes, clear it
      if (this.selected && this.isDisabledDate(this.selected)) {
        this.selected = undefined;
      }
    }
console.log("here === ",this.selected_Date,this.selected,changes['selected_Date']);
    // If parent changed selectedDate input, respond to it (jump to month + highlight)
    if (changes['selected_Date'] && changes['selected_Date'].currentValue !== undefined) {
      
      const newVal = changes['selected_Date'].currentValue;
      this.applySelectedDateInput(newVal);
      this.buildGrid();
    }
    if(changes['selected_Date'].currentValue == "" || changes['selected_Date'].currentValue == undefined){
      this.selected = null;
      this.isSelected(null);
    }
  }

  /** Parse and store disabled/enabled/min/max sets */
  private normalizeInputs() {
    // disabled
    this.disabledSet.clear();
    for (const d of this.disabledDates || []) {
      const dt = (d instanceof Date) ? d : new Date(d);
      if (!isNaN(dt.getTime())) this.disabledSet.add(this.toKey(this.truncate(dt)));
    }

    // enabled
    this.enabledSet = new Set<string>();
    for (const d of this.enabledDates || []) {
      const dt = (d instanceof Date) ? d : new Date(d);
      if (!isNaN(dt.getTime())) this.enabledSet.add(this.toKey(this.truncate(dt)));
    }

    // min / max
    this.min = this.parseDateInput(this.minDate);
    this.max = this.parseDateInput(this.maxDate);

    if (this.min && this.max && this.min > this.max) {
      console.warn('Calendar: minDate is after maxDate — ignoring bounds.');
      this.min = undefined;
      this.max = undefined;
    }
  }

  /** Parses string|Date into truncated Date or undefined */
  private parseDateInput(input?: string | Date): Date | undefined {
    if (input === undefined || input === null) return undefined;
    if (input instanceof Date) {
      if (isNaN(input.getTime())) return undefined;
      return this.truncate(input);
    }
    const s = String(input).trim();
    if (!s) return undefined;

    // Try Date constructor (handles ISO and yyyy-mm-dd in most browsers)
    const dt = new Date(s);
    if (!isNaN(dt.getTime())) return this.truncate(dt);

    // fallback YYYY-MM-DD
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) {
      const y = Number(m[1]), mo = Number(m[2]) - 1, d = Number(m[3]);
      const dobj = new Date(y, mo, d);
      if (!isNaN(dobj.getTime())) return this.truncate(dobj);
    }
    return undefined;
  }

  private toKey(d: Date) {
    return `${d.getFullYear()}-${(d.getMonth()+1).toString().padStart(2,'0')}-${d.getDate().toString().padStart(2,'0')}`;
  }

  private truncate(d: Date) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  /** Build grid for current viewDate (keeps current-month days visible per your earlier requirement) */
  private buildGrid() {
    const year = this.viewDate.getFullYear();
    const month = this.viewDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startingDayOfWeek = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    this.weeks = [];
    let day = 1;

    for (let i = 0; i < 6; i++) {
      const week: (number | null)[] = [];
      for (let j = 0; j < 7; j++) {
        if (i === 0 && j < startingDayOfWeek) {
          week.push(null);
        } else if (day > daysInMonth) {
          week.push(null);
        } else {
          // show the whole current month even if minDate is later in same month
          const isBeforeMinMonth =
            this.min &&
            (year < this.min.getFullYear() ||
              (year === this.min.getFullYear() && month < this.min.getMonth()));

          const isAfterMaxMonth =
            this.max &&
            (year > this.max.getFullYear() ||
              (year === this.max.getFullYear() && month > this.max.getMonth()));

          if (isBeforeMinMonth || isAfterMaxMonth) {
            // hide entire months outside range
            week.push(null);
          } else {
            week.push(day);
          }

          day++;
        }
      }
      this.weeks.push(week);
    }
  }

  /** Return true if a date is disallowed */
  private isDisabledDate(date: Date): boolean {
    if (!date || isNaN(date.getTime())) return true;
    const d = this.truncate(date);

    if (this.enabledSet && this.enabledSet.size > 0) {
      if (!this.enabledSet.has(this.toKey(d))) return true;
    }

    if (this.min && d < this.min) return true;
    if (this.max && d > this.max) return true;

    if (this.disableWeekends) {
      const wd = d.getDay();
      if (wd === 0 || wd === 6) return true;
    }

    if (this.disabledSet.has(this.toKey(d))) return true;
    return false;
  }

  // wrapper used by template
  isDisabled(dayOrDate: number | null | Date): boolean {
    if (dayOrDate === null) return true;
    let d: Date;
    if (typeof dayOrDate === 'number') {
      d = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth(), dayOrDate);
    } else {
      d = dayOrDate;
    }
    return this.isDisabledDate(d);
  }

  isAvailable(day: number | null): boolean {
    if (!day) return false;
    return !this.isDisabled(day);
  }

  isSelected(day: number | null): boolean {
    if (!day || !this.selected) return false;
    const d = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth(), day);
    return this.toKey(this.truncate(d)) === this.toKey(this.truncate(this.selected));
  }

  isToday(day: number | null): boolean {
    if(this.showTodayCircle){
        if (!day) return false;
    const d = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth(), day);
    return this.toKey(this.truncate(d)) === this.toKey(this.truncate(this.today));
    }else{
      return false;
    }
  
  }

  /** User clicks: select and emit (unless suppressed) */
  select(day: number | null) {
    if (!day) return;
    if (this.isDisabled(day)) return;

    const chosen = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth(), day);
    this.selected = this.truncate(chosen);

    if (!this.suppressEmit) {
      this.dateSelected.emit(this.selected);
    }
  }

  /** Apply a selected date passed from parent (string|Date).
   *  Sets viewDate to the selected month and highlights the day if allowed.
   *  Does NOT emit dateSelected back to parent to avoid loops.
   */
  private applySelectedDateInput(input: string | Date | undefined) {
    if (!input) return;
    const parsed = this.parseDateInput(input);
    if (!parsed) return;

    // If date is disabled (out of bounds/explicitly disabled), ignore selection
    if (this.isDisabledDate(parsed)) {
      // Optionally: you could still navigate to that month but not highlight the date.
      // For now we do not change selection when input is invalid/disabled.
      // To navigate to the month anyway, uncomment next two lines:
      // this.viewDate = new Date(parsed.getFullYear(), parsed.getMonth(), 1);
      // this.buildGrid();
      return;
    }

    // Programmatic selection: suppress emitting back to parent
    this.suppressEmit = true;
    this.selected = this.truncate(parsed);
    // ensure calendar displays that month
    this.viewDate = new Date(parsed.getFullYear(), parsed.getMonth(), 1);
    this.suppressEmit = false;
  }

  /** pick default (today) if nothing selected and today is available */
  private selectDefaultIfPossible() {
    const today = this.truncate(new Date());
    if (!this.isDisabledDate(today)) {
      this.selected = today;
      // emit because this is a meaningful selection event at init
      this.dateSelected.emit(this.selected);
    }
  }

  // Navigation (respect min/max month limits)
  prevMonth() {
    const prevMonth = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() - 1, 1);
    // block if month entirely before min
    if (this.min) {
      if (
        prevMonth.getFullYear() < this.min.getFullYear() ||
        (prevMonth.getFullYear() === this.min.getFullYear() && prevMonth.getMonth() < this.min.getMonth())
      ) {
        return;
      }
    }
    this.viewDate = prevMonth;
    this.buildGrid();
  }

  nextMonth() {
    const nextMonth = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() + 1, 1);
    if (this.max) {
      if (
        nextMonth.getFullYear() > this.max.getFullYear() ||
        (nextMonth.getFullYear() === this.max.getFullYear() && nextMonth.getMonth() > this.max.getMonth())
      ) {
        return;
      }
    }
    this.viewDate = nextMonth;
    this.buildGrid();
  }
}
