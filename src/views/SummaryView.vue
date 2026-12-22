<script setup lang="ts">
import { DEBTS_LABEL, STATIC_PAYMENT_TYPE_VALUE, SUSCRIPTION_PAYMENT_TYPE_VALUE } from '@/constants';
import { useStore } from '@/stores/store';
import { ItemType, type ICustomDate, type IExpense, type IMobileRecord, type IMobileSummarySection, type IMonth, type IYear, type Month } from '@/types';
import Card from 'primevue/card';
import Divider from 'primevue/divider';
import Select from 'primevue/select';
import Checkbox from 'primevue/checkbox';
import Chart from 'primevue/chart';
import Column from 'primevue/column';
import Menu from 'primevue/menu';
import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import AmountCard from '@/components/AmountCard.vue';
import SummaryTable from '@/components/SummaryTable/SummaryTable.vue';
import AmountItem from '@/components/SummaryTable/AmountItem.vue';
import AnnualSummary from '@/components/AnnualSummary.vue';
import MobileFab from '@/components/mobile/MobileFab.vue';
import MobileSection from '@/components/mobile/MobileSection.vue';
import MobileSummary from '@/components/mobile/MobileSummary.vue';
import MonthStepper from '@/components/mobile/MonthStepper.vue';
import useIsMobile from '@/hooks/useIsMobile';
import { formatCurrency, formatShortRange, getExpenseDetails, getRemainingAmountToPay, getRemainingPayments, joinDetails, periodIncludesCustomDate, sortByAmount } from '@/utils';

const { months, years, incomes, expenses, debts } = useStore()
const router = useRouter()
const isMobile = useIsMobile()
const addMenu = ref()

const addMenuItems = [
  {
    label: 'Nuevo ingreso',
    icon: 'pi pi-money-bill',
    command: () => router.push('/incomes?openModal=true'),
  },
  {
    label: 'Nuevo gasto',
    icon: 'pi pi-wallet',
    command: () => router.push('/expenses?openModal=true'),
  },
  {
    label: 'Nueva suscripción',
    icon: 'pi pi-receipt',
    command: () => router.push('/expenses?openModal=true&expenseType=3'),
  },
  {
    label: 'Nueva deuda',
    icon: 'pi pi-credit-card',
    command: () => router.push('/debts?openModal=true'),
  },
]

const toggleAddMenu = (event: Event) => {
  addMenu.value.toggle(event)
}

const currentMonth = new Date().getMonth() + 1
const currentYear = new Date().getFullYear()

const selectedMonth = ref<IMonth>({value: currentMonth, label: months[currentMonth - 1].label})
const selectedYear = ref<IYear>({value: currentYear, label: `${currentYear}`})

const monthsToRender = computed(() => {
  return selectedYear.value.value > currentYear ? months : months.filter(month => month.value >= currentMonth - 1)
})
const yearsToRender = years.filter(year => year.value >= currentYear)

watch(monthsToRender, (availableMonths) => {
  if (!availableMonths.some(month => month.value === selectedMonth.value.value)) {
    selectedMonth.value = months[currentMonth - 1]
  }
})

const selectedDate = computed<ICustomDate>(() => ({ month: selectedMonth.value?.value as Month, year: selectedYear.value?.value }))
const { paidItems } = storeToRefs(useStore())

const getPaidItemKey = (itemId: string, itemType: ItemType) => {
  return `${itemType}:${itemId}:${selectedDate.value.year}-${selectedDate.value.month}`
}

const isItemPaid = (itemId: string, itemType: ItemType) => {
  return Boolean(paidItems.value[getPaidItemKey(itemId, itemType)])
}

const toggleItemPaid = (itemId: string, itemType: ItemType, isChecked: boolean) => {
  paidItems.value = {
    ...paidItems.value,
    [getPaidItemKey(itemId, itemType)]: isChecked,
  }
}

const areAllItemsPaid = (items: { id: string }[], itemType: ItemType) => {
  return items.length > 0 && items.every(item => isItemPaid(item.id, itemType))
}

const areSomeItemsPaid = (items: { id: string }[], itemType: ItemType) => {
  return items.some(item => isItemPaid(item.id, itemType))
}

const toggleAllItemsPaid = (items: { id: string }[], itemType: ItemType, isChecked: boolean) => {
  const updatedPaidItems = { ...paidItems.value }

  items.forEach(item => {
    updatedPaidItems[getPaidItemKey(item.id, itemType)] = isChecked
  })

  paidItems.value = updatedPaidItems
}

const generalExpensesToRender = computed(() => {
  return expenses.filter(expense => {
    const expenseMonth = expense.date?.month || 0
    const expenseYear = expense.date?.year || 0
    const isStaticPaymentType = expense.type?.value === STATIC_PAYMENT_TYPE_VALUE || expense.type?.value === SUSCRIPTION_PAYMENT_TYPE_VALUE
    const isInSelectedDate = (expenseMonth === selectedMonth.value?.value && expenseYear === selectedYear.value?.value)

    return !isStaticPaymentType && isInSelectedDate
  })
})

const totalGeneralExpenses = computed(() => {
  return generalExpensesToRender.value.reduce((acc, expense) => acc + expense.amount, 0)
})

const staticExpensesToRender = computed(() => {
  return expenses.filter(expense => expense.type?.value === STATIC_PAYMENT_TYPE_VALUE)
})

const totalStaticExpenses = computed(() => {
  return staticExpensesToRender.value.reduce((acc, expense) => acc + expense.amount, 0)
})

const suscriptionsToRender = computed(() => {
  return expenses.filter(expense => expense.type?.value === SUSCRIPTION_PAYMENT_TYPE_VALUE)
})

const totalSuscriptions = computed(() => {
  return suscriptionsToRender.value.reduce((acc, expense) => acc + expense.amount, 0)
})

const incomesToRender = computed(() => {
  return incomes.filter(income => {
    const isInIncomePeriod = periodIncludesCustomDate({
      startedAt: income.startedAt,
      endedAt: income.endedAt,
    }, selectedDate.value)

    return income.type?.value === STATIC_PAYMENT_TYPE_VALUE || isInIncomePeriod
  })
})

const totalIncomes = computed<number>(() => {
  return incomesToRender.value.reduce((acc, income) => acc + income.amount, 0)
})

const debtsToRender = computed(() => {
  return debts.filter(debt => {
    const isInDebtPeriod = periodIncludesCustomDate({
      startedAt: debt.startedAt,
      endedAt: debt.endedAt,
    }, selectedDate.value)

    return isInDebtPeriod
  }).map(debt => {
    return {
      ...debt,
      remainingPayments: getRemainingPayments(debt, selectedDate.value),
      remainingAmountToPay: getRemainingAmountToPay(debt, selectedDate.value)
    }
  })
})

const totalDebts = computed(() => {
  return debtsToRender.value.reduce((acc, debt) => acc + debt.amount, 0)
})

const allExpensesToRender = computed(() => {
  return expenses.filter((expense) => {
    const expenseMonth = expense.date?.month || 0
    const expenseYear = expense.date?.year || 0
    const isStaticPaymentType = expense.type?.value === STATIC_PAYMENT_TYPE_VALUE || expense.type?.value === SUSCRIPTION_PAYMENT_TYPE_VALUE
    const isInSelectedDate = (expenseMonth === selectedMonth.value?.value && expenseYear === selectedYear.value?.value)

    return isStaticPaymentType || isInSelectedDate
  })
})

const totalALLExpenses = computed(() => {
  return totalGeneralExpenses.value + totalStaticExpenses.value + totalSuscriptions.value
})

const totalToPay = computed<number>(() => {
  return totalDebts.value + totalALLExpenses.value
})

const totalPaid = computed(() => {
  const paidExpenses = allExpensesToRender.value
    .filter(expense => isItemPaid(expense.id, ItemType.EXPENSE))
    .reduce((acc, expense) => acc + expense.amount, 0)

  const paidDebts = debtsToRender.value
    .filter(debt => isItemPaid(debt.id, ItemType.DEBT))
    .reduce((acc, debt) => acc + debt.amount, 0)

  return paidExpenses + paidDebts
})

const totalPending = computed(() => {
  return Math.max(totalToPay.value - totalPaid.value, 0)
})

const totalToSave = computed(() => {
  return totalIncomes.value - totalToPay.value
})

const expensesChartData = computed(() => {
  const expensesData = allExpensesToRender.value.reduce((acc, expense) => {
    const expenseType = expense.type?.label || 'Sin Tipo'
    acc[expenseType] = acc[expenseType] ? acc[expenseType] + expense.amount : expense.amount

    return acc
  }, {} as Record<string, number>)

  const debtsData = debtsToRender.value.reduce((acc, debt) => {
    acc[DEBTS_LABEL] = acc[DEBTS_LABEL] ? acc[DEBTS_LABEL] + debt.amount : debt.amount

    return acc
  }, {} as Record<string, number>)

  return {
    labels: Object.keys({...expensesData, ...debtsData}),
    datasets: [
      {
        data: Object.values({...expensesData, ...debtsData}),
        backgroundColor: ['#ff5500', "#5390ff", "#ff308f", "#59b0aa", '#eae300'],
        hoverBackgroundColor: ['#f54a00', "#155dfc", "#e60076", "#59b0aa", '#eae300']
      }
    ]
  }
})

const balanceChartData = computed(() => {
  const balanceData = {
    labels: ['Monto a pagar', 'Disponible / Ahorro'],
    datasets: [
      {
        data: [totalToPay.value, totalToSave.value],
        backgroundColor: ['#ff413c', '#27b54d'],
        hoverBackgroundColor: ['#e7000b', '#00a63e']
      }
    ]
  }

  return balanceData
})

const toExpenseRecords = (items: IExpense[]): IMobileRecord[] => sortByAmount(items).map((expense) => ({
  id: expense.id,
  title: expense.name,
  subtitle: getExpenseDetails(expense),
  amount: expense.amount,
  isPaid: isItemPaid(expense.id, ItemType.EXPENSE),
}))

const mobileSections = computed<IMobileSummarySection[]>(() => [
  {
    title: 'Ingresos',
    icon: 'pi-money-bill',
    total: totalIncomes.value,
    emptyLabel: 'No hay ingresos registrados',
    records: sortByAmount(incomesToRender.value).map((income) => ({
      id: income.id,
      title: income.name,
      subtitle: joinDetails(income.type?.label, formatShortRange(income)),
      amount: income.amount,
    })),
  },
  {
    title: 'Suscripciones',
    icon: 'pi-receipt',
    total: totalSuscriptions.value,
    emptyLabel: 'No hay suscripciones registradas',
    itemType: ItemType.EXPENSE,
    records: toExpenseRecords(suscriptionsToRender.value),
  },
  {
    title: 'Gastos fijos',
    icon: 'pi-wallet',
    total: totalStaticExpenses.value,
    emptyLabel: 'No hay gastos registrados',
    itemType: ItemType.EXPENSE,
    records: toExpenseRecords(staticExpensesToRender.value),
  },
  {
    title: 'Retiros y otros gastos',
    icon: 'pi-wallet',
    total: totalGeneralExpenses.value,
    emptyLabel: 'No hay gastos registrados',
    itemType: ItemType.EXPENSE,
    records: toExpenseRecords(generalExpensesToRender.value),
  },
  {
    title: 'Deudas',
    icon: 'pi-credit-card',
    total: totalDebts.value,
    emptyLabel: 'No hay deudas registradas',
    itemType: ItemType.DEBT,
    records: sortByAmount(debtsToRender.value).map((debt) => ({
      id: debt.id,
      title: debt.name,
      subtitle: joinDetails(
        debt.type?.label,
        `Pagos restantes: ${debt.remainingPayments}`,
        `Resta ${formatCurrency(debt.remainingAmountToPay)}`,
      ),
      amount: debt.amount,
      isPaid: isItemPaid(debt.id, ItemType.DEBT),
    })),
  },
])

const toggleAllById = (ids: string[], itemType: ItemType, isChecked: boolean) => {
  toggleAllItemsPaid(ids.map((id) => ({ id })), itemType, isChecked)
}
</script>

<template>
  <main v-if="isMobile">
    <MonthStepper v-model:month="selectedMonth" v-model:year="selectedYear" />
    <MobileSummary
      :total-incomes="totalIncomes"
      :total-to-pay="totalToPay"
      :total-to-save="totalToSave"
      :total-paid="totalPaid"
      :total-pending="totalPending"
      :sections="mobileSections"
      @toggle-paid="toggleItemPaid"
      @toggle-all="toggleAllById"
    >
      <AnnualSummary :selected-date="selectedDate" />
      <MobileSection v-if="totalToPay > 0 && totalToSave > 0" title="Gráficas" icon="pi-chart-pie">
        <h3 class="font-semibold text-center mb-2">Balance</h3>
        <Chart type="doughnut" :data="balanceChartData" class="max-w-80 mx-auto mb-6" />
        <h3 class="font-semibold text-center mb-2">Todos los gastos</h3>
        <Chart type="doughnut" :data="expensesChartData" class="max-w-80 mx-auto" />
      </MobileSection>
    </MobileSummary>
    <MobileFab label="Agregar un registro financiero" aria-haspopup="menu" @click="toggleAddMenu" />
    <Menu ref="addMenu" :model="addMenuItems" popup />
  </main>
  <main v-else>
    <div class="grid gap-2 mb-4 sticky top-0 bg-s z-10 p-5 bg-sky-950 lg:grid-cols-[auto_auto_auto] lg:justify-end">
      <div class="grid items-center justify-start">
        <h1 class="text-lg lg:text-xl font-semibold text-white">
          <i class="pi pi-chart-line" style="font-size: 14px;"></i>
          Balance proyectado para
        </h1>
      </div>
      <div class="grid grid-cols-2 gap-4 lg:justify-self-end">
        <Select v-model="selectedMonth" :options="monthsToRender" optionLabel="label" placeholder="Mes" />
        <Select v-model="selectedYear" :options="yearsToRender" optionLabel="label" placeholder="Año" />
      </div>
      <div class="grid lg:justify-self-end">
        <Button
          class="w-full lg:w-auto"
          label="Agregar"
          icon="pi pi-plus"
          aria-label="Agregar un registro financiero"
          aria-haspopup="menu"
          @click="toggleAddMenu"
        />
        <Menu ref="addMenu" :model="addMenuItems" popup />
      </div>
    </div>

    <div class="p-5">
      <div class="grid lg:grid-cols-3 gap-4">
        <AmountCard
          :amount="totalIncomes"
          label="Ingresos"
          icon-class="pi-money-bill"
          :date="selectedDate"
          label-class="text-green-600"
        />

        <AmountCard
          :amount="totalToPay"
          label="Monto a Pagar"
          icon-class="pi-wallet"
          :date="selectedDate"
          label-class="text-red-600"
        />

        <AmountCard
          :amount="totalToSave"
          label="Disponible - Ahorro"
          icon-class="pi-arrow-up"
          :date="selectedDate"
          :label-class="totalToSave > 0 ? 'text-green-600' : 'text-red-600'"
        />
      </div>

      <div v-if="totalToPay > 0 && totalToSave > 0" class="grid lg:grid-cols-2 gap-4 mt-5">
        <Card class="grid place-content-center cols-span-2">
          <template #title>
            <div class="grid place-items-center">
              <span class="font-bold">
                <i class="pi pi-chart-pie"></i>
                Balance
              </span>
            </div>
          </template>
          <template #content>
            <div class="grid place-content-center w-full">
              <Chart type="doughnut" :data="balanceChartData" class="w-full" />
            </div>
          </template>
          <template #footer>
            <div class="grid place-items-end">
              <span class="text-xs text-gray-500 p-1">
                <i class="pi pi-calendar" style="font-size: 14px;"></i>
                {{ months[selectedDate.month - 1].label }} {{ selectedDate.year }}
              </span>
            </div>
          </template>
        </Card>

        <Card class="grid place-content-center cols-span-2">
          <template #title>
            <div class="grid place-items-center">
              <span class="font-bold">
                <i class="pi pi-chart-pie"></i>
                Todos los gastos
              </span>
            </div>
          </template>
          <template #content>
            <div class="grid place-content-center w-full">
              <Chart type="doughnut" :data="expensesChartData" class="w-full" />
            </div>
          </template>
          <template #footer>
            <div class="grid place-items-end">
              <span class="text-xs text-gray-500 p-1">
                <i class="pi pi-calendar" style="font-size: 14px;"></i>
                {{ months[selectedDate.month - 1].label }} {{ selectedDate.year }}
              </span>
            </div>
          </template>
        </Card>
      </div>

      <div class="grid lg:grid-cols-2 gap-4 mt-5">
        <AmountCard
          :amount="totalPaid"
          label="Monto Pagado"
          icon-class="pi-check-circle"
          :date="selectedDate"
          label-class="text-green-600"
        />

        <AmountCard
          :amount="totalPending"
          label="Monto Faltante"
          icon-class="pi-clock"
          :date="selectedDate"
          :label-class="totalPending > 0 ? 'text-red-600' : 'text-green-600'"
        />
      </div>

      <Divider />

      <AnnualSummary
        class="mb-12"
        :selected-date="selectedDate"
      />

      <Divider />

      <SummaryTable
        class="mb-12"
        icon-class="pi-money-bill"
        sort-field="amount"
        title-label="Ingresos"
        empty-state-label="No hay ingresos registrados"
        contextual-action-label="Agregar ingreso"
        contextual-action-to="/incomes?openModal=true"
        :initial-open="incomesToRender.length > 0"
        :rows="incomesToRender"
        :sub-title-label="formatCurrency(totalIncomes)"
      >
        <template #columns>
          <Column field="name" header="Concepto" sortable class="w-1/5"/>
          <Column field="type.label" header="Tipo" sortable class="w-1/5"/>
          <Column field="amount" header="Cantidad" sortable class="w-1/5">
            <template #body="slotProps">
              <AmountItem :amount="slotProps.data.amount" is-currency />
            </template>
          </Column>
        </template>
      </SummaryTable>

      <Divider />

      <SummaryTable
        class="mb-12"
        icon-class="pi-receipt"
        sort-field="amount"
        title-label="Suscripciones"
        empty-state-label="No hay suscripciones registradas"
        contextual-action-label="Agregar suscripción"
        contextual-action-to="/expenses?openModal=true&expenseType=3"
        :initial-open="suscriptionsToRender.length > 0"
        :rows="suscriptionsToRender"
        :sub-title-label="formatCurrency(totalSuscriptions)"
      >
        <template #columns>
          <Column field="name" header="Concepto" sortable class="w-1/5"/>
          <Column field="amountType.label" header="Tipo de cantidad" sortable class="w-1/5"/>
          <Column field="amount" header="Cantidad" sortable class="w-1/5">
            <template #body="slotProps">
              <AmountItem :amount="slotProps.data.amount" is-currency />
            </template>
          </Column>
          <Column />
          <Column field="id" class="w-1/5">
            <template #header>
              <div class="flex items-center justify-end gap-2 w-full">
                <span>Pagado</span>
                <Checkbox
                  :binary="true"
                  :model-value="areAllItemsPaid(suscriptionsToRender, ItemType.EXPENSE)"
                  :indeterminate="areSomeItemsPaid(suscriptionsToRender, ItemType.EXPENSE) && !areAllItemsPaid(suscriptionsToRender, ItemType.EXPENSE)"
                  @update:model-value="(value) => toggleAllItemsPaid(suscriptionsToRender, ItemType.EXPENSE, Boolean(value))"
                />
              </div>
            </template>
            <template #body="slotProps">
              <div class="flex justify-end w-full">
                <Checkbox
                  :binary="true"
                  :model-value="isItemPaid(slotProps.data.id, ItemType.EXPENSE)"
                  @update:model-value="(value) => toggleItemPaid(slotProps.data.id, ItemType.EXPENSE, Boolean(value))"
                />
              </div>
            </template>
          </Column>
        </template>
      </SummaryTable>

      <Divider />

      <SummaryTable
        class="mb-12"
        icon-class="pi-wallet"
        sort-field="amount"
        title-label="Gastos fijos"
        empty-state-label="No hay gastos registrados"
        contextual-action-label="Agregar gasto fijo"
        contextual-action-to="/expenses?openModal=true&expenseType=1"
        :initial-open="staticExpensesToRender.length > 0"
        :rows="staticExpensesToRender"
        :sub-title-label="formatCurrency(totalStaticExpenses)"
      >
        <template #columns>
          <Column field="name" header="Concepto" sortable class="w-1/5"/>
          <Column field="amountType.label" header="Tipo de cantidad" sortable class="w-1/5"/>
          <Column field="amount" header="Cantidad" sortable class="w-1/5">
            <template #body="slotProps">
              <AmountItem :amount="slotProps.data.amount" is-currency />
            </template>
          </Column>
          <Column />
          <Column field="id" class="w-1/5">
            <template #header>
              <div class="flex items-center justify-end gap-2 w-full">
                <span>Pagado</span>
                <Checkbox
                  :binary="true"
                  :model-value="areAllItemsPaid(staticExpensesToRender, ItemType.EXPENSE)"
                  :indeterminate="areSomeItemsPaid(staticExpensesToRender, ItemType.EXPENSE) && !areAllItemsPaid(staticExpensesToRender, ItemType.EXPENSE)"
                  @update:model-value="(value) => toggleAllItemsPaid(staticExpensesToRender, ItemType.EXPENSE, Boolean(value))"
                />
              </div>
            </template>
            <template #body="slotProps">
              <div class="flex justify-end w-full">
                <Checkbox
                  :binary="true"
                  :model-value="isItemPaid(slotProps.data.id, ItemType.EXPENSE)"
                  @update:model-value="(value) => toggleItemPaid(slotProps.data.id, ItemType.EXPENSE, Boolean(value))"
                />
              </div>
            </template>
          </Column>
        </template>
      </SummaryTable>

      <Divider />

      <SummaryTable
        class="mb-12"
        icon-class="pi-wallet"
        sort-field="amount"
        title-label="Retiros y otros gastos"
        empty-state-label="No hay gastos registrados"
        contextual-action-label="Agregar retiro o gasto"
        contextual-action-to="/expenses?openModal=true"
        :initial-open="generalExpensesToRender.length > 0"
        :rows="generalExpensesToRender"
        :sub-title-label="formatCurrency(totalGeneralExpenses)"
      >
        <template #columns>
          <Column field="name" header="Concepto" sortable class="w-1/5"/>
          <Column field="type.label" header="Tipo" sortable class="w-1/5"/>
          <Column field="amount" header="Cantidad" sortable class="w-1/5">
            <template #body="slotProps">
              <AmountItem :amount="slotProps.data.amount" is-currency />
            </template>
          </Column>
          <Column />
          <Column field="id" class="w-1/5">
            <template #header>
              <div class="flex items-center justify-end gap-2 w-full">
                <span>Pagado</span>
                <Checkbox
                  :binary="true"
                  :model-value="areAllItemsPaid(generalExpensesToRender, ItemType.EXPENSE)"
                  :indeterminate="areSomeItemsPaid(generalExpensesToRender, ItemType.EXPENSE) && !areAllItemsPaid(generalExpensesToRender, ItemType.EXPENSE)"
                  @update:model-value="(value) => toggleAllItemsPaid(generalExpensesToRender, ItemType.EXPENSE, Boolean(value))"
                />
              </div>
            </template>
            <template #body="slotProps">
              <div class="flex justify-end w-full">
                <Checkbox
                  :binary="true"
                  :model-value="isItemPaid(slotProps.data.id, ItemType.EXPENSE)"
                  @update:model-value="(value) => toggleItemPaid(slotProps.data.id, ItemType.EXPENSE, Boolean(value))"
                />
              </div>
            </template>
          </Column>
        </template>
      </SummaryTable>

      <Divider />

      <SummaryTable
        class="mb-12"
        icon-class="pi-credit-card"
        sort-field="amount"
        title-label="Deudas"
        empty-state-label="No hay deudas registradas"
        contextual-action-label="Agregar deuda"
        contextual-action-to="/debts?openModal=true"
        :initial-open="debtsToRender.length > 0"
        :rows="debtsToRender"
        :sub-title-label="formatCurrency(totalDebts)"
      >
        <template #columns>
          <Column field="name" header="Concepto" sortable class="w-1/5"/>
          <Column field="type.label" header="Tipo" sortable class="w-1/5"/>
          <Column field="amount" header="Cantidad" sortable class="w-1/5">
            <template #body="slotProps">
              <AmountItem :amount="slotProps.data.amount" is-currency />
            </template>
          </Column>
          <Column field="remainingPayments" header="Pagos restantes" sortable class="w-1/5">
            <template #body="slotProps">
              <AmountItem :amount="slotProps.data.remainingPayments" />
            </template>
          </Column>
          <Column field="remainingAmountToPay" header="Monto restante" sortable class="w-1/5">
            <template #body="slotProps">
              <AmountItem :amount="slotProps.data.remainingAmountToPay" is-currency />
            </template>
          </Column>
          <Column field="id" class="w-1/5">
            <template #header>
              <div class="flex items-center justify-end gap-2 w-full">
                <span>Pagado</span>
                <Checkbox
                  :binary="true"
                  :model-value="areAllItemsPaid(debtsToRender, ItemType.DEBT)"
                  :indeterminate="areSomeItemsPaid(debtsToRender, ItemType.DEBT) && !areAllItemsPaid(debtsToRender, ItemType.DEBT)"
                  @update:model-value="(value) => toggleAllItemsPaid(debtsToRender, ItemType.DEBT, Boolean(value))"
                />
              </div>
            </template>
            <template #body="slotProps">
              <div class="flex justify-end w-full">
                <Checkbox
                  :binary="true"
                  :model-value="isItemPaid(slotProps.data.id, ItemType.DEBT)"
                  @update:model-value="(value) => toggleItemPaid(slotProps.data.id, ItemType.DEBT, Boolean(value))"
                />
              </div>
            </template>
          </Column>
        </template>
      </SummaryTable>
    </div>
  </main>
</template>
