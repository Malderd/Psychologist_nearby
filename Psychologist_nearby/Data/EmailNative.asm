.code

PUBLIC HasConsecutiveDots

; RCX — адрес строки UTF-16
; RDX — количество символов
; EAX — 1, если найдены две точки подряд, иначе 0

HasConsecutiveDots PROC
    xor eax, eax

    cmp rdx, 2
    jb done

    dec rdx

scan:
    cmp word ptr [rcx], 002Eh
    jne next_char

    cmp word ptr [rcx + 2], 002Eh
    je found

next_char:
    add rcx, 2
    dec rdx
    jnz scan
    ret

found:
    mov eax, 1

done:
    ret
HasConsecutiveDots ENDP

END
