// Menu, copy-to-clipboard, the contact form (validation and states) and the 404 path.
// Prototype: the form validates and shows its states, but never sends anything.
(function () {
  'use strict'
  var node = document.getElementById('i18n')
  var i18n = node ? JSON.parse(node.textContent) : {}

  // Mobile menu: a disclosure button; Escape closes it and returns focus.
  var menuBtn = document.querySelector('.menu-btn')
  var nav = document.getElementById('site-nav')
  if (menuBtn && nav) {
    var setOpen = function (open) {
      menuBtn.setAttribute('aria-expanded', String(open))
      nav.classList.toggle('is-open', open)
    }
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') !== 'true'
      setOpen(open)
      if (open) {
        var first = nav.querySelector('a')
        if (first) first.focus()
      }
    })
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false)
    })
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setOpen(false)
        menuBtn.focus()
      }
    })
  }

  // Copy the email address.
  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
    var target = document.querySelector(btn.getAttribute('data-copy'))
    var status = btn.parentNode.querySelector('.copy-status')
    btn.addEventListener('click', function () {
      var value = target.textContent.trim()
      var done = function (ok) {
        status.textContent = ok ? i18n.copied : i18n.copyFailed
        if (!ok) {
          var range = document.createRange()
          range.selectNodeContents(target)
          var sel = window.getSelection()
          sel.removeAllRanges()
          sel.addRange(range)
        }
        setTimeout(function () { status.textContent = '' }, 2500)
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(value).then(function () { done(true) }, function () { done(false) })
      else done(false)
    })
  })

  // Contact form.
  var form = document.getElementById('contact-form')
  if (form && i18n.form) {
    var f = i18n.form
    var summary = document.getElementById('form-summary')
    var status = document.getElementById('form-status')
    var submit = form.querySelector('[type="submit"]')
    var fields = {
      name: form.elements.name,
      email: form.elements.email,
      message: form.elements.message,
    }
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
    var tried = false
    var check = function (key) {
      var v = fields[key].value.trim()
      if (key === 'name') return v ? '' : f.errors.nameRequired
      if (key === 'email') return !v ? f.errors.emailRequired : EMAIL.test(v) ? '' : f.errors.emailInvalid
      if (key === 'message') return !v ? f.errors.messageRequired : v.length < 20 ? f.errors.messageShort : ''
      return ''
    }
    var show = function (key, msg) {
      var input = fields[key]
      var err = document.getElementById('f-' + key + '-error')
      err.textContent = msg
      if (msg) input.setAttribute('aria-invalid', 'true')
      else input.removeAttribute('aria-invalid')
    }
    Object.keys(fields).forEach(function (key) {
      fields[key].addEventListener('blur', function () { if (tried) show(key, check(key)) })
      fields[key].addEventListener('input', function () { if (tried && fields[key].hasAttribute('aria-invalid')) show(key, check(key)) })
    })
    form.addEventListener('submit', function (e) {
      e.preventDefault()
      tried = true
      status.textContent = ''
      status.className = 'form-status'
      if (form.elements.website.value) { // honeypot: act as if it worked
        form.reset()
        status.textContent = f.success
        return
      }
      var errors = []
      Object.keys(fields).forEach(function (key) {
        var msg = check(key)
        show(key, msg)
        if (msg) errors.push([key, msg])
      })
      var list = summary.querySelector('ul')
      list.textContent = ''
      if (errors.length) {
        errors.forEach(function (pair) {
          var li = document.createElement('li')
          var a = document.createElement('a')
          a.href = '#f-' + pair[0]
          a.textContent = pair[1]
          a.addEventListener('click', function (ev) { ev.preventDefault(); fields[pair[0]].focus() })
          li.appendChild(a)
          list.appendChild(li)
        })
        summary.hidden = false
        summary.focus()
        return
      }
      summary.hidden = true
      submit.disabled = true
      submit.textContent = f.sending
      setTimeout(function () {
        submit.disabled = false
        submit.textContent = f.submit
        status.className = 'form-status is-ok'
        status.textContent = f.success
        var note = document.createElement('small')
        note.textContent = f.prototypeNote
        status.appendChild(note)
        form.reset()
        tried = false
      }, 900)
    })
  }

  // 404: show the path that was asked for.
  var pathNode = document.querySelector('[data-path]')
  if (pathNode) pathNode.textContent = window.location.pathname
})()
