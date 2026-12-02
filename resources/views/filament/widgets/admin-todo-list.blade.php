<x-filament-widgets::widget>
    <x-filament::section :heading="__('admin.dashboard.todo.heading')">
        @php($tasks = $this->getTasks())

        @if ($tasks === [])
            <p class="text-sm text-gray-500 dark:text-gray-400">{{ __('admin.dashboard.todo.empty') }}</p>
        @else
            <div class="overflow-x-auto">
                <table class="w-full text-start text-sm">
                    <thead>
                        <tr class="border-b border-gray-200 text-gray-500 dark:border-white/10 dark:text-gray-400">
                            <th class="py-2 pe-4 text-start font-medium">{{ __('admin.dashboard.todo.task') }}</th>
                            <th class="py-2 pe-4 text-start font-medium">{{ __('admin.dashboard.todo.type') }}</th>
                            <th class="py-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($tasks as $task)
                            <tr class="border-b border-gray-100 last:border-0 dark:border-white/5">
                                <td class="py-3 pe-4">{{ $task['label'] }}</td>
                                <td class="py-3 pe-4">
                                    <x-filament::badge>{{ $task['type'] }}</x-filament::badge>
                                </td>
                                <td class="py-3 text-end">
                                    <x-filament::button tag="a" :href="$task['url']" size="sm" color="gray">
                                        {{ __('admin.dashboard.todo.open') }}
                                    </x-filament::button>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </x-filament::section>
</x-filament-widgets::widget>
