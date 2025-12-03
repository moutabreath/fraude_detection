import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { CanvasJSAngularChartsModule } from '@canvasjs/angular-charts';

import { FraudeDetailsService } from '../fraude-details-service';
import { Fraude } from '../entities/Fraude';

@Component({
  selector: 'app-fraudes',
  imports: [CommonModule, FormsModule, CanvasJSAngularChartsModule],
  providers: [DatePipe],
  standalone: true,
  templateUrl: './fraudes.component.html',
  styleUrls: ['./fraudes.component.css'],
})
export class FraudesComponent {

  groceryDailyEntries: Fraude[] = [];
  // The 'from' and 'to' properties are bound to the date inputs, which require 'yyyy-MM-dd' format.
  public from: string;
  public to: string;
  chartOptions = {}

  constructor(private fraudeDetailsService: FraudeDetailsService, private datePipe: DatePipe) {
    this.from = this.datePipe.transform(new Date(2021, 5, 1), 'yyyy-MM-ddTHH:mm:ss.SSSZ')!;
    this.to = this.datePipe.transform(new Date(2021, 11, 21), 'yyyy-MM-ddTHH:mm:ss.SSSZ')!;
  }


  ngOnInit(): void {
    this.applyFilter();
  }

  applyFilter(): void {
    if (this.from && this.to) {
      // Create Date objects from the input strings.
      // Appending T00:00:00 ensures they are parsed as local time, avoiding timezone shifts.
      const fromDate = new Date(`${this.from}T00:00:00`);
      const toDate = new Date(`${this.to}T00:00:00`);

      this.fraudeDetailsService.getDailyEntriesInRange(fromDate, toDate)
        .then(entries => {
          this.groceryDailyEntries = entries;
          this.updateChartOptions();
        })
        .catch(error => {
          console.error('Error fetching data:', error);
        });
    }

  }


  updateChartOptions(): void {
    const sortedEntries = this.groceryDailyEntries.sort((a, b) =>
      new Date(a.day).getTime() - new Date(b.day).getTime()
    );
    const legend = {
      cursor: "pointer",
      verticalAlign: "bottom",
      horizontalAlign: "right",
      dockInsidePlotArea: true,
      itemclick: function (e: any) {
        if (typeof (e.dataSeries.visible) === "undefined" || e.dataSeries.visible) {
          e.dataSeries.visible = false;
        } else {
          e.dataSeries.visible = true;
        }
        e.chart.render();
      }
    }

    this.chartOptions = {
      animationEnabled: true,
      theme: "light2",
      title: {
        text: "Transactions"
      },
      axisX: {
        valueFormatString: "DD MMM YYYY",
        crosshair: {
          enabled: true,
          snapToDataPoint: true
        }
      },
      axisY: {
        title: "Transaction Amount ($)",
        prefix: "$",
        crosshair: {
          enabled: true
        }
      },
      toolTip: {
        content: "<b>{x}</b><br/><span style='color: {color};'>{name}</span>: ${y}",
        shared: true
      },
      legend: legend,
      data: [
        {
          type: "line",
          showInLegend: true,
          name: "Income",
          color: "#36a2eb",
          dataPoints: sortedEntries.map(entry => ({
            x: new Date(entry.day.toString().split('T')[0]),
            y: entry.income
          }))
        },
        {
          type: "line",
          showInLegend: true,
          name: "Outcome (as negative)",
          color: "#ff6384",
          dataPoints: sortedEntries.map(entry => ({
            x: new Date(entry.day.toString().split('T')[0]),
            y: -entry.outcome
          }))
        }
      ]
    }
  }
}