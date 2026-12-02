<x-filament-widgets::widget>
    @php($tasks = $this->getTasks())

    <div class="mimi-todo">
        <table>
            <thead>
                <tr>
                    <th>{{ __('admin.dashboard.todo.heading') }}</th>
                    <th>{{ __('admin.dashboard.todo.type') }}</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
                @forelse ($tasks as $task)
                    <tr>
                        <td>{{ $task['label'] }}</td>
                        <td><span class="mimi-chip mimi-chip-{{ $task['kind'] }}">{{ $task['type'] }}</span></td>
                        <td><a href="{{ $task['url'] }}">{{ __('admin.dashboard.todo.open') }}</a></td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="3">{{ __('admin.dashboard.todo.empty') }}</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</x-filament-widgets::widget>
