<x-filament-panels::page>
    @php($t = fn (string $key, array $replace = []) => __('admin.measurement.'.$key, $replace))
    @php($percent = fn (?int $value) => $value === null ? '—' : $value.'%')

    <div class="mimi-stat-grid">
        @foreach ($counted as $name)
            <div class="mimi-stat">
                <div class="mimi-stat-label">{{ $t('events.'.$name->value) }}</div>
                <div class="mimi-stat-value">{{ $report['totals'][$name->value]['d7'] }}</div>
                <div class="mimi-stat-note">{{ $t('d7') }} · {{ $report['totals'][$name->value]['d30'] }} {{ $t('d30_short') }}</div>
            </div>
        @endforeach
        <div class="mimi-stat">
            <div class="mimi-stat-label">{{ $t('completion_rate') }}</div>
            <div class="mimi-stat-value">{{ $percent($report['completionRate']['d7']) }}</div>
            <div class="mimi-stat-note">{{ $t('d7') }} · {{ $percent($report['completionRate']['d30']) }} {{ $t('d30_short') }}</div>
        </div>
    </div>

    <div class="mimi-todo">
        <table>
            <thead>
                <tr>
                    <th>{{ $t('day') }}</th>
                    @foreach ($counted as $name)
                        <th>{{ $t('events.'.$name->value) }}</th>
                    @endforeach
                </tr>
            </thead>
            <tbody>
                @foreach ($report['daily'] as $row)
                    <tr>
                        <td>{{ \Illuminate\Support\Carbon::parse($row['date'])->format('d/m/Y') }}</td>
                        @foreach ($names as $name)
                            <td>{{ $row['counts'][$name] }}</td>
                        @endforeach
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div class="mimi-todo">
        <table>
            <thead>
                <tr>
                    <th colspan="5">{{ $t('audio_title') }} ({{ $t('d30') }}): {{ $report['audioErrorTotal'] }}</th>
                </tr>
                <tr>
                    <th>{{ $t('col_os') }}</th>
                    <th>{{ $t('col_browser') }}</th>
                    <th>{{ $t('col_kind') }}</th>
                    <th>{{ $t('col_errors') }}</th>
                    <th>{{ $t('col_opens') }}</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($report['audioErrors'] as $row)
                    <tr>
                        <td>{{ $t('os.'.$row['os']) }}</td>
                        <td>{{ $t('browser.'.$row['browser']) }}</td>
                        <td>{{ $t('kinds.'.$row['kind']) }}</td>
                        <td>{{ $row['count'] }}</td>
                        <td>{{ $row['opens'] }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5">{{ $t('audio_empty') }}</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>

    <p class="mimi-stat-note">{{ $t('footer', ['days' => config('mimi.events.retention_days')]) }}</p>
</x-filament-panels::page>
