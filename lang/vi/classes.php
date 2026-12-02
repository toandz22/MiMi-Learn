<?php

declare(strict_types=1);

return [
    // Lỗi danh sách bé ở B4 (mỗi lỗi một dòng, hiện dưới ô danh sách).
    'roster' => [
        'too_long' => 'Dòng :line dài quá :max ký tự. Cô chỉ nhập tên gọi hoặc mã.',
        'phone' => 'Dòng :line giống số điện thoại. Cô chỉ nhập tên gọi hoặc mã, không nhập số điện thoại.',
        'birthday' => 'Dòng :line giống ngày sinh. Cô chỉ nhập tên gọi hoặc mã, không nhập ngày sinh.',
        'too_many' => 'Mỗi lớp tối đa :max bé. Lớp này còn chỗ cho :remaining bé.',
        'empty' => 'Cô nhập ít nhất một bé nhé.',
    ],

    'student_name' => [
        'too_long' => 'Tên gọi dài quá :max ký tự.',
        'phone' => 'Tên gọi giống số điện thoại. Cô chỉ nhập tên gọi hoặc mã.',
        'birthday' => 'Tên gọi giống ngày sinh. Cô chỉ nhập tên gọi hoặc mã.',
    ],

    'age_band_required' => 'Cô chọn nhóm tuổi cho lớp nhé.',

    'attributes' => [
        'name' => 'tên lớp',
        'age_band' => 'nhóm tuổi',
        'students' => 'danh sách bé',
        'display_name' => 'tên gọi',
    ],

    'flash' => [
        'created' => 'Đã tạo lớp.',
        'updated' => 'Đã lưu lớp.',
        'deleted' => 'Đã xóa lớp.',
        'students_added' => 'Đã thêm bé vào lớp.',
        'student_updated' => 'Đã lưu tên bé.',
        'student_deleted' => 'Đã xóa bé và kết quả của bé.',
    ],
];
